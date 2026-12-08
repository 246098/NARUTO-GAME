require "RLRequest"
require ("util/localizable")
require ("util/protocol")
require ("global/cfg")

local actType = "4"
local actId = "4"
local activityData
local itemData
local m_touchPoint
local tableview
local requestBuyTimes = 0
local btn1
local btn2
local btn3
-- 重新按 monthData 刷按钮状态（领取成功后立即生效，不用退出重进）
local refreshMonthUI = function() end
local claimLabels = {}
local claimedLabels = {}
local validityLabels = {}

local function clickGetPack(index)
	--if monthData[index+1] == 0 then
	--end
	return nil
end

local function onBtnClick(btn)
	CSoundMgr:instance():PlayEffect(SOUND_BUTTON)

	local index
	if btn == btn1 then
		index = 1
	elseif btn == btn2 then
		index = 2
	elseif btn == btn3 then
		index = 3
	else
		return nil
	end

	if monthData[index] == 0 then
		local playerMgr = CPlayerDataMgr:instance()
		local playerData = playerMgr:GetPlayerInfoData()
		local uid = playerData.m_uid
		local urlpath = GetUrlNormalHeader(uid,9100,"rl_w_activity")
		urlpath = AddData(urlpath, "ActType", actType)
		urlpath = AddData(urlpath, "ActID", actId)
		urlpath = AddData(urlpath, "SubID", index)
		local p = CCPoint:new()
		p.x = index
		GetMainMenu():ShowLoadingDlg();
		CCHttpRequest:openWithUserData(urlpath, kHttpPost, p, "query=param1&other=params"):sendWithHandler(
		function(res, hnd)
			GetMainMenu():CloseLoadding();
			local p = res:getHttpRequest():getUserData()
			local index = tolua.cast(p, "CCPoint").x
			local resData = res:getResponseData()
			local code = res:getResponseCode()
			local xfile = xml.parse(resData)
			local item = xfile:find("RENLONG")
			if item == nil then
				return nil
			end
			local retcode = item.code
			if retcode == "0" then
				--local monthXML = xfile:find("month")
				--local recash = monthXML:find("recash")[1]
				--CPlayerDataMgr:instance():AddGold(recash)
				if newsCount > 0 then
					newsCount = newsCount - 1
				end
				--updated by gongsun 2014.4.14 将开关上的新消息标志刷新
				if ui_activityPopupLayer.getPopupActivityData then
					for k, v in pairs(ui_activityPopupLayer.getPopupActivityData) do
						if v.icon == "activity3" and tonumber(v.newscount) > 0 then
							v.newscount = tonumber(v.newscount) - 1
							CPlayerDataMgr:instance():SetActivityNews("activity3", v.newscount)
							break
						end
					end
				end
				-------------------------------------------------------
				CPlayerDataMgr:instance():SetActivityNewsNum(newsCount)
				GetActTopBarView():Refresh()
				
				-- 私服：月卡每天额外给 VIP 经验（服务端回 <vipgain>/<viplevel>/<viplevelup>）
				local vg = item:find("vipgain")
				local vl = item:find("viplevel")
				local vu = item:find("viplevelup")
				local gain = vg and tonumber(vg[1]) or 0
				if gain > 0 then
					local lv = vl and tonumber(vl[1]) or 0
					local up = vu and tonumber(vu[1]) or 0
					if up == 1 then
						GetMainMenu():ShowTextTip(string.format(localizable.monthCard_vip_up_tip, gain, lv), -1)
					else
						GetMainMenu():ShowTextTip(string.format(localizable.monthCard_vip_exp_tip, gain), -1)
					end
				else
					GetMainMenu():ShowTextTip(localizable.monthCard_get_success,-1)
				end
				-- 领完当天变「已领取」（monthData=2），否则按钮还能再点
				monthData[index] = 2
				refreshMonthUI()
			else
				GetMainMenu():ShowErrorTip(retcode,-1)
			end
		end)
	end

	local function appleBuyCallBack(jsonStr, orderStrId, shopGoodIdStr)
        local playerMgr = CPlayerDataMgr:instance()
		local playerData = playerMgr:GetPlayerInfoData()
		local uid = playerData.m_uid
        local urlpath = GetUrlNormalHeader(uid, protocol.CMD_PAYPACK, protocol.URL_W_APPLE_BUY)
		local postValue = string.format("{\"receipt-data\":\"%s\",\"password\":\"%s\"}", jsonStr, "your_secret_here")
		urlpath = AddData(urlpath, "rc", postValue)
		--cclog("1111----%s", urlpath)
		GetMainMenu():ShowLoadingDlg()
		CCHttpRequest:open(urlpath, kHttpPost,"query=param1&other=params"):sendWithHandler(
		function(res, hnd)
			GetMainMenu():CloseLoadding()
			local resData = res:getResponseData()
			--cclog("1111----%s\n", resData)
			local code = res:getResponseCode()
			local xfile = xml.parse(resData)
			local item = xfile:find("RENLONG")
			if item == nil then
				return nil
			end
			local retcode = item.code
			if retcode == "0" then
                local appleOrderId = item:find("orderid")[1]
				local urlpath1 = GetUrlNormalHeader(uid, protocol.CMD_KY_CHECKORDER, protocol.URL_R_KY_CHECKORDER)
				urlpath1 = AddData(urlpath1, "DealNo", appleOrderId)
				GetMainMenu():ShowLoadingDlg()
				CCHttpRequest:open(urlpath1, kHttpPost,"query=param1&other=params"):sendWithHandler(
				function(res, hnd)
					GetMainMenu():CloseLoadding()
					local resData = res:getResponseData()
					--cclog("1111----001--%s\n", resData)
					local code = res:getResponseCode()
					local xfile = xml.parse(resData)
					local item = xfile:find("RENLONG")
					local retcode = item.code
					if retcode == "0" then
						GetMainMenu():ShowTextTip(localizable.ui_buy_success_tips, -1)
						CallBackFinishTrans();
					else
						GetMainMenu():ShowTextTip(localizable.ui_buy_failed_tips, -1)
					end
				end)
			elseif retcode == "250013" or retcode == "250014" then
				GetMainMenu():ShowTextTip(localizable.ui_buy_order_tips, -1)
				CallBackFinishTrans();
			else
				requestBuyTimes = requestBuyTimes + 1
				if requestBuyTimes < 2 then
                    --cclog("1111---second:%s", tostring(requestBuyTimes))
					appleBuyCallBack(jsonStr, orderStrId, shopGoodIdStr)
                else
                    --cclog("1111---second2:%s", tostring(requestBuyTimes))
                    GetMainMenu():ShowTextTip(localizable.ui_buy_failed_tips, -1)
				end
			end
		end)
	end

	if monthData[index] == 1 then
		-- 私服：购买暂未开放（售价是人民币 25/50/198，充值功能后面再加）。
		-- 现在月卡只能由 GM 后台发放；这里只弹本地提示，不发请求。
		GetMainMenu():ShowTextTip(localizable.monthCard_buy_closed, -1)
	end

	if monthData[index] == 2 then
		GetMainMenu():ShowTextTip(localizable.monthCard_not_enough_time,-1)
	end
	return nil
end

-- 用 CCBI 里「获取」图片的位置对齐按钮文字和有效期。
local function makeStateLabel(card, i, text, cache, size, offsetY)
	if cache[i] then
		return cache[i]
	end
	local anchor = card:GetNode("label_get"..tostring(i))
	if anchor == nil then
		return nil
	end
	local posX, posY = anchor:getPosition()
	local parent = anchor:getParent() or card
	local ok, label = pcall(function()
		return CCLabelTTFWithStroke:create(text, "Arial-BoldMT", size,
			ccc3(255, 255, 255), ccc3(46, 40, 30), CCSizeMake(0, -1), 2)
	end)
	if not ok or label == nil then
		label = CCLabelTTF:create(text, "Arial-BoldMT", size)
	end
	label:setAnchorPoint(ccp(0.5, 0.5))
	label:setPosition(posX, posY + offsetY)
	parent:addChild(label)
	cache[i] = label
	return label
end

local function initCard(card)
	-- 三档固定：25元 / 50元 / 永久。第三档原版只有 iOS 显示，私服安卓也显示
	-- （createView 两个平台都用 activity/MonthCard3.ccbi）。
	local cardnum = 3
	for i = 1, cardnum do
		local spriteName = "btn_item"..tostring(i).."_buy"
		local labelGet = "label_get"..tostring(i)
		local labelBuy = "label_buy"..tostring(i)

		local nodeGet = card:GetNode(labelGet)
		local nodeBuy = card:GetNode(labelBuy)
		local btn = tolua.cast(card:GetNode(spriteName), "CCControlButton")

		local state = monthData[i]
		local canClaim = state == 0
		local claimed = state == 2
		local lblClaim = makeStateLabel(card, i, "领取", claimLabels, 34, 0)
		local lblClaimed = makeStateLabel(card, i, "已领取", claimedLabels, 34, 0)
		if nodeGet then tolua.cast(nodeGet, "CCNode"):setVisible(canClaim and not lblClaim) end
		if nodeBuy then tolua.cast(nodeBuy, "CCNode"):setVisible(not canClaim and not claimed) end
		if lblClaim then lblClaim:setVisible(canClaim) end
		if lblClaimed then lblClaimed:setVisible(claimed) end

		local validityText = ""
		local validity = monthValidity and monthValidity[i]
		if (canClaim or claimed) and validity then
			if validity.permanent then
				validityText = "永久有效"
			elseif validity.remainingDays and validity.remainingDays > 0 then
				validityText = string.format("剩余 %d 天", validity.remainingDays)
			end
		end
		local lblValidity = validityLabels[i]
		if validityText ~= "" and not lblValidity then
			lblValidity = makeStateLabel(card, i, validityText, validityLabels, 26, 48)
		end
		if lblValidity then
			lblValidity:setString(validityText)
			lblValidity:setVisible(validityText ~= "")
		end
		if btn then
			btn:setEnabled(not claimed)
		end
	end

	btn1 = tolua.cast(card:GetNode("btn_item1_buy"), "CCControlButton")
	btn2 = tolua.cast(card:GetNode("btn_item2_buy"), "CCControlButton")
	btn3 = tolua.cast(card:GetNode("btn_item3_buy"), "CCControlButton")

	return nil
end

local function createView()
	local proxy = CCBProxy:create()
	proxy:retain()
	local contentNode = GetActivityView():GetNodeContent()
	local contentSize = contentNode:getContentSize()
	-- 两个平台都用三档 CCBI（第三档 = 永久卡，排在 50 元下面）
	local n = proxy:readCCBFromFileBySize("activity/MonthCard3.ccbi", contentSize)
    local layer = tolua.cast(n, "CCLayer")
	local card = CActivityCommonCardView:create()
	card:setTag(100)
	card:SetProxy(proxy)
	card:AssignCCBMemberVariable(proxy:getMemberVariables())
	-- 新卡片视图：文字标签缓存必须清空（旧标签挂在旧视图上）
	claimLabels = {}
	claimedLabels = {}
	validityLabels = {}
	initCard(card)
	-- 让 onBtnClick 里的 refreshMonthUI() 能按最新 monthData 重刷按钮
	refreshMonthUI = function()
		initCard(card)
	end
	layer:addChild(card)
	layer:setTag(100)

	-- 初始化按钮
	proxy:handleButtonEvent(btn1, function(button, event)
		onBtnClick(button)
		return nil
	end, CCControlEventTouchUpInside)
	proxy:handleButtonEvent(btn2, function(button, event)
		onBtnClick(button)
		return nil
	end, CCControlEventTouchUpInside)
	proxy:handleButtonEvent(btn3, function(button, event)
		onBtnClick(button)
		return nil
	end, CCControlEventTouchUpInside)

	return layer
end


tableview = createView()

local activityView = GetActivityView()
local contentNode = activityView:GetNodeContent()
contentNode:addChild(tableview)
