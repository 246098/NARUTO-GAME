
module("ui_rechargeTurnedCardLayer", package.seeall)
baseClass(layer_base_t, ui_rechargeTurnedCardLayer)
require("ui_layer/ui_commonOrgMainDescLayer")
require("ui_layer/ui_commonTipDialog")

function init(self)
	self.contentNode_ = GetActivityView():GetNodeContent()
	self.contentSize = self.contentNode_:getContentSize()
    local ccbiAttrTable = { name = "activity/RechargeTurnedCardView.ccbi", size = self.contentSize }
    layer_base_t.init(self, true, ccbiAttrTable)

    self.playerMgr = CPlayerDataMgr:instance()
    self.playerData = self.playerMgr:GetPlayerInfoData()

    self.datas = {}

	self.deltatime = 0
    self.m_state = 0
    self.turn_state = 0
    self.is_first_turn_card = true
    self.has_started_timer = false

    self:init_ui()
    self:init_binding_event()
    self:requestBaseInfo()
end

function requestBaseInfo(self)
    
    local urlpath = GetUrlNormalHeader(self.playerData.m_uid, 1, "rl_x_drawcard")
    --cclog("rl_x_drawcard---cmd:1--%s", urlpath)
    function requestBaseInfoCallback (data)
        
        self.datas = parseXMLData(data)

        -- 确定重置状态
        self.is_first_turn_card = true
        for k = 0, #self.cards - 1 do
            local idx = k
            if idx == 0 then
                idx = ""
            end
            idx = "cell" .. idx
            
            local i = self.datas.cell_info[idx].curr_index
            if (i ~= -1) then
                self.is_first_turn_card = false
                break
            end
        end

        -- 如果是重置状态，就要将所有的牌翻开显示，否则就显示指定的那几个牌
        if (self.is_first_turn_card == true) then
            --cclog("is_first_turn_card == true")
            for i = 1, #self.cards do

                local data = nil
                local idx = i - 1
                if idx == 0 then
                    idx = ""
                end
                idx = "cell" .. idx
                data = self.datas.cell_info[idx]

                local card = self.cards[i]
                card:setTurned(i - 1)
                card:setItemName(data.name)
                card:setItemNum(data.drop_num)
                card:setQuality(data.quality)
                card:setIcon(data.drop_id)
            end

            self.turn_state = 0
        else
            --cclog("is_first_turn_card == false")

            for k = 0, #self.cards - 1 do
                local idx = k
                if idx == 0 then
                    idx = ""
                end
                idx = "cell" .. idx
            
                local data = self.datas.cell_info[idx]
                local i = data.curr_index
                if (i ~= -1) then
                    local card = self.cards[i + 1]
                    card:setTurned(i)
                    card:setItemName(data.name)
                    card:setItemNum(data.drop_num)
                    card:setQuality(data.quality)
                    card:setIcon(data.drop_id)
                end
            end

            for i = 1, #self.cards do
                local card = self.cards[i]
                if (card:hasTurned() == false) then
                    card:setTurned(-1)
                end
            end

            self.turn_state = 1
        end

        --cclog("--20160304-- needscore:%d", tonumber(self.datas.basic.this_number))
        self:updateScoreInfo(self.datas.basic.left_number, self.datas.basic.this_number)

        if (self.has_started_timer == false) then
            self.has_started_timer = true

            local function updateLeftTimeLabel(fDeltaTime)
		        self.deltatime = self.deltatime + fDeltaTime
		        if self.deltatime >= 1 then
			        local intPart, floatPart = math.modf(self.deltatime)
			        self.m_resttime = self.m_resttime - intPart
			        if self.m_resttime > 0 then
				        local timeStr = self:getTime()
				        self.text_title:setString(timeStr)
                        --cclog(timeStr)
				        self.deltatime = floatPart
			        else
				        self.m_state = 1
				        self.text_title:unscheduleUpdate()
                        self.text_title:setString(localizable.ui_monopoly_end) 
			        end
		        end
	        end

            self.m_resttime = self.datas.basic.remain_time
            --cclog("rest time = " .. self.m_resttime)
            if (self.m_resttime > 0) then
                self.m_state = 0
                self.text_title:scheduleUpdateWithPriorityLua(updateLeftTimeLabel, 0)
                local time_desc = self:getTime()
                --cclog(time_desc)
                self.text_title:setString(time_desc)
            else
		        self.m_state = 1
		        self.text_title:setString(localizable.ui_monopoly_end)        
            end
        end
        
    end
    sendRequest(urlpath, requestBaseInfoCallback)
end

function init_ui(self)
    if self.proxy_ ~= nil then
        
        local proxy = self.proxy_

        self.text_title = getLabelTTFFromCCB(proxy, "text_title")
        self.btn_recharge = getButtonFromCCB(proxy, "btn_recharge")
        self.text_score_desc = getLabelTTFFromCCB(proxy, "text_score_desc")
        self.text_turncard_desc = getLabelTTFFromCCB(proxy, "text_turncard_desc")
        self.btn_reset = getButtonFromCCB(proxy, "btn_reset")
        self.btn_refresh = getButtonFromCCB(proxy, "btn_refresh")
        self.btn_help = getButtonFromCCB(proxy, "btn_help")
        self.node_cards = getNodeFromCCB(proxy, "node_cards")
        self.node_refresh_animation = getNodeFromCCB(proxy, "node_refresh_animation")

        self.cards = {}
        for i = 1, 9 do 
            self.cards[i] = getNodeFromCCB(proxy, "node_card_" .. i)
            local card = self.cards[i]

            card.index = i - 1
            card.node_not_turned = getNodeFromCCB(proxy, "node_not_turned_" .. i)
            card.node_turned = getNodeFromCCB(proxy, "node_turned_" .. i)
            card.node_turned_animation = getNodeFromCCB(proxy, "node_turned_animation_" .. i)
            card.btn_card = getButtonFromCCB(proxy, "btn_card_" .. i)
            card.text_name = getLabelTTFFromCCB(proxy, "text_name_" .. i)
            card.btn_item = getButtonFromCCB(proxy, "btn_item_" .. i)
            card.sprite_frame = getSpriteFromCCB(proxy, "sprite_frame_" .. i)
            card.text_num = getLabelBMFontFromCCB(proxy, "text_item_num_" .. i)
            card.sprite_item_other = getSpriteFromCCB(proxy, "sprite_item_normal_" .. i)
            card.sprite_item_npc = getSpriteFromCCB(proxy, "sprite_item_npc_" .. i)
            card.sprite_piece_flag = getSpriteFromCCB(proxy, "sprite_piece_flag_" .. i)
            card.itemInfo = {}

            function card:setTurned(idx)
                local bTurned = (idx == card.index)
                self.node_turned:setVisible(bTurned)
                self.node_not_turned:setVisible(not bTurned)
                self.id = idx
            end

            function card:hasTurned()
                return (self.id ~= nil and self.id == self.index)
            end

            function card:setQuality(quality)
                self.sprite_frame:setDisplayFrame(rl_get_frameicon(E_FRAMETYPE_SMALL, quality))
            end

            function card:setItemName(name)
                self.itemInfo.name = name
                self.text_name:setString(name)
            end

            function card:setItemNum(num)
                self.itemInfo.num = num
                self.text_num:setString(num)
            end

            function card:setIcon(id)

                self.itemInfo.dropId = id
                local mainType, subType, itemId = setObjTypeInfo(id)
                self.itemInfo.mainType = mainType
                self.itemInfo.subType = subType
                self.itemInfo.itemId = itemId

                local icon = rl_get_iconsprite(mainType, subType, E_FRAMETYPE_SMALL, itemId, true)
                local isPiece = false
                self.sprite_item_other:setDisplayFrame(icon)
                self.sprite_item_npc:setVisible(false)
                self.sprite_item_other:setVisible(true)
 	            if (tonumber(mainType) == 5) then
                    isPiece = true
                    self.sprite_item_npc:setVisible(true)
                    self.sprite_item_other:setVisible(false)
                    self.sprite_item_npc:setDisplayFrame(icon)
	            elseif (tonumber(mainType) == 1)  then
                    if (tonumber(subType) == 1) then
                        self.sprite_item_npc:setVisible(true)
                        self.sprite_item_other:setVisible(false)
                        self.sprite_item_npc:setDisplayFrame(icon)
                    end
                    if (tonumber(subType) == 5) then
		                isPiece = true
                    end
	            end
                
                --showDetailInfo(id, mainType, subType, itemId, isPiece)

                self.sprite_piece_flag:setVisible(isPiece)
            end

            --[[
            checkObj(card.node_not_turned, "node_not_turned" .. i)
            checkObj(card.node_turned, "node_turned" .. i)
            checkObj(card.node_turned_animation, "node_turned_animation" .. i)
            checkObj(card.btn_card, "btn_card" .. i)
            checkObj(card.text_name, "text_name" .. i)
            checkObj(card.btn_item, "btn_item" .. i)
            checkObj(card.sprite_frame, "sprite_frame" .. i)
            checkObj(card.text_num, "text_num" .. i)
            checkObj(card.sprite_item_other, "sprite_item_other" .. i)
            checkObj(card.sprite_item_npc, "sprite_item_npc" .. i)
            checkObj(card.sprite_piece_flag, "sprite_piece_flag" .. i)
            --]]
        end
    end
end

function showDetailInfo(id, mainType, subType, itemId, isPiece)
    cclog("-------------")
    cclog("drop id == " .. id)
    cclog("mainType == " .. mainType)
    cclog("subType == " .. subType)
    cclog("itemId == " .. itemId)
    cclog("isPiece == " .. tostring(isPiece))
    cclog("-------------")
end

function checkObj(obj, name)
    if (obj == nil) then
        cclog(name .. " is nil")
    end
end

function turnCard(self, pos)
    
    local data = {}
    data.title = localizable.ui_rechargeTurnedCard_title
    data.desc = localizable.ui_rechargeTurnedCard_turnCardConfirm
    data.callback = function (index)

        if (index == 1) then  --确定
            local card = self.cards[pos]

            local urlpath = GetUrlNormalHeader(self.playerData.m_uid, 2, "rl_x_drawcard")
            urlpath = AddData(urlpath,"CurrIndex", card.index)

            --cclog("rl_x_drawcard---cmd:2--%s", urlpath)

            function requestTurnCardCallback (data)
        
                self.datas = parseXMLData(data)

                local award = data:find("award")
                ShowAward(award)

                self:requestBaseInfo()
            end
            sendRequest(urlpath, requestTurnCardCallback)
                    
        elseif (index == 2) then  -- 取消

        elseif (index == 3) then  -- 关闭

        end
    end

    local descLayer = createObj(ui_commonTipDialog, data)
	GetMainMenu():GetModelLayer():AddDialog(descLayer.node_, 3)
end

function checkActivityState(self)
    if (self.m_state == 1) then
        GetMainMenu():ShowTextTip(localizable.ui_border_end, -1)
    else
        return true
    end
end

function init_binding_event(self)
    if self.proxy_ ~= nil then

        for i = 1, #self.cards do

            self:init_btn_binding_event(self.cards[i].btn_card,
                function (button, event)
                    if self:checkActivityState() then
                        self:turnCard(i) 
                    end
                end,
                ""
            ) 

            function showItemInfo(itemInfo)
			    if itemInfo.mainType == "5" then
				    local descStr = itemInfo.name .. localizable.ui_secret_shop_suipian .. tostring(itemInfo.num)
				    --CGameObjElement:ShowCommonItemDetail(tonumber(self.data.type), tonumber(self.data.subtype), tonumber(self.data.icon), descStr)
				    local info = DataMgr.GetDataByID("Struct_Piece_Info", tonumber(itemInfo.itemId))
				    if info.m_piece_type == 1 then
		                CGameObjElement:ShowCommonItemDetail(1, 1, tonumber(info.m_piece_targetthingID), descStr)
		            elseif info.m_piece_type == 2 then
		                CGameObjElement:ShowCommonItemDetail(1, 2, tonumber(info.m_piece_targetthingID), descStr)
		            elseif info.m_piece_type == 3 then
		                CGameObjElement:ShowCommonItemDetail(1, 3, tonumber(info.m_piece_targetthingID), descStr)
                    elseif info.m_piece_type == 5 then--宠物碎片，显示宠物详情
                        CGameObjElement:ShowCommonItemDetail(7, 5, tonumber(info.m_piece_targetthingID), descStr)
		            end    
			    elseif itemInfo.mainType == "1" and itemInfo.subType == "5" then
				    local descStr = itemInfo.name .. localizable.ui_secret_shop_suipian .. tostring(itemInfo.num)
				    CGameObjElement:ShowCommonItemDetail(tonumber(itemInfo.mainType), tonumber(itemInfo.subType), tonumber(itemInfo.itemId), descStr)
                else
				    local descStr = itemInfo.name .. " x " .. tostring(itemInfo.num)
				    CGameObjElement:ShowCommonItemDetail(tonumber(itemInfo.mainType), tonumber(itemInfo.subType), tonumber(itemInfo.itemId), descStr)
			    end
            end

           self:init_btn_binding_event(self.cards[i].btn_item,
                function (button, event)
                    showItemInfo(self.cards[i].itemInfo)
                end,
                ""
            ) 
        end  

        self:init_btn_binding_event(self.btn_reset,
            function (button, event)
                if (self:checkActivityState()) then
                    self:resetTurnCard()
                end
            end,
            localizable.ui_rechargeTurnedCard_reset
        )

        self:init_btn_binding_event(self.btn_refresh,
            function (button, event)
                if (self:checkActivityState()) then
                    self:refreshTurnCard()
                end
            end,
            localizable.ui_rechargeTurnedCard_refresh
        )

        self:init_btn_binding_event(self.btn_recharge,
            function (button, event)
                if (self:checkActivityState()) then
                    self:gotoRecharge()
                end
            end,
            ""
        )

        self:init_btn_binding_event(self.btn_help,
            function (button, event)
                local datas = localizable.ui_rechargeTurnedCard_helpDesc
                datas.title = localizable.ui_rechargeTurnedCard_title
                local descLayer = createObj(ui_commonOrgMainDescLayer, datas)
			    GetMainMenu():GetModelLayer():AddDialog(descLayer.node_, 3)
            end,
            ""
        )
    end
end

function showTurnCardAnimation(self)
    self.view = LuaSubView:create()
        if self.view == nil then
        return nil
    end

    local contentSize = GetMainMenu():GetSubContentNode():getContentSize()
    self.view:LoadCCBI("animations/TurnedCard.ccbi", contentSize)

    self.node_refresh_animation:addChild(self.view)

    local function animFinished ()
        if self.schedule then
            CCDirector:sharedDirector():getScheduler():unscheduleScriptEntry(self.schedule)
            self.schedule = nil
            self.node_cards:setVisible(true)
            self.view:removeFromParentAndCleanup(true)
            GetMainMenu():CloseLoadding() 

        end
    end

    self.schedule = CCDirector:sharedDirector():getScheduler():scheduleScriptFunc(animFinished, 2.5, false)
    GetMainMenu():ShowUnvisibleLoadingDlg()
end

function refreshTurnCard(self)

    if (self.is_first_turn_card == true and self.turn_state == 0) then
        self.turn_state = 1

        self:showRefreshAnimation()
    else
        local allCardsHasTurned = true
        for i = 1, #self.cards do
            allCardsHasTurned = self.cards[i]:hasTurned()
            if (allCardsHasTurned == false) then
                break
            end
        end

        if (allCardsHasTurned == true) then
            GetMainMenu():ShowTextTip(localizable.ui_rechargeTurnedCard_allCardsHasTurnedTip, -1)
        elseif (self.turn_state == 1) then
            GetMainMenu():ShowTextTip(localizable.ui_rechargeTurnedCard_hasTurnedCard, -1)
        end
    end
end

function showRefreshAnimation(self)
    
    for i = 1, #self.cards do
        self.cards[i]:setTurned(-1)
    end

    local function waitingCallback ()
        if self.schedule then
            CCDirector:sharedDirector():getScheduler():unscheduleScriptEntry(self.schedule)
            self.schedule = nil
            GetMainMenu():CloseLoadding()
            self.node_cards:setVisible(false)
            self:showTurnCardAnimation()
        end
    end

    self.schedule = CCDirector:sharedDirector():getScheduler():scheduleScriptFunc(waitingCallback, 0.3, false)
    GetMainMenu():ShowUnvisibleLoadingDlg()

end

function refreshData(self)
    local urlpath = GetUrlNormalHeader(self.playerData.m_uid, 1, "rl_x_drawcard")
    --cclog("rl_x_drawcard---cmd:1--%s", urlpath)
    function refreshDataCallback (data)
        self.datas = parseXMLData(data)

        self:updateScoreInfo(self.datas.basic.left_number, self.datas.basic.this_number)
    end
    sendRequest(urlpath, refreshDataCallback)
end

function resetTurnCard(self)

    local data = {}
    data.title = localizable.ui_rechargeTurnedCard_title
    data.desc = localizable.ui_rechargeTurnedCard_resetTip
    data.callback = function (index)

        if (index == 1) then  --确定
            local urlpath = GetUrlNormalHeader(self.playerData.m_uid, 3, "rl_x_drawcard")

            --cclog("rl_x_drawcard---cmd:3--%s", urlpath)

            function resetTurnCardCallback (data)    
                for i = 1, #self.cards do
                    self.cards[i]:setTurned(true)
                end
                self:requestBaseInfo()    
                
                GetMainMenu():ShowTextTip(localizable.ui_rechargeTurnedCard_hasResetCards, -1)     
            end

            sendRequest(urlpath, resetTurnCardCallback)   
                    
        elseif (index == 2) then  -- 取消

        elseif (index == 3) then  -- 关闭

        end
    end

    local descLayer = createObj(ui_commonTipDialog, data)
	GetMainMenu():GetModelLayer():AddDialog(descLayer.node_, 3)

end

function gotoRecharge(self)
    local puchaseLayer = createObj(ui_purchaseLayer, self)
    GetMainMenu():GetModelLayer():AddDialog(puchaseLayer.node_, 3)
end

function updateScoreInfo(self, curScore, needScore)
    local score_desc = localizable.ui_rechargeTurnedCard_scoreDesc .. ":" .. curScore
    --cclog(score_desc)
    self.text_score_desc:setString(score_desc)

    local score_need_desc = localizable.ui_rechargeTurnedCard_needScoreDesc .. ":" .. needScore
    --cclog(score_need_desc)
    self.text_turncard_desc:setString(score_need_desc)    
end

function getTime(self)
    return localizable.ui_rechargeTurnedCard_timeCountDown .. ":" .. tools.convertTimeElectronicWatch(self.m_resttime, 3.2)
end

function checkState(state, id, desc)
    local s = desc .. " item id = "
    if (true == state) then
        s = "has " .. s
    else
        s = "has not " .. s
    end
    cclog(s .. id)
end

---------------------common------------------------

function onNodeCleanup(self)
    if self.proxy_ then
        self.proxy_:release()
    end
    layer_base_t.onNodeCleanup(self)
end

function getNumber(data, name)
    return tonumber(data:find(name)[1])
end

function getString(data, name)
    return tostring(data:find(name)[1])
end

function init_btn_binding_event(self, btn_node, callback, btn_title_text)
    btn_node:setTouchEnabled(true)
    btn_node:setTouchPriority(kCCMenuHandlerPriority - 1)
    self.proxy_:handleButtonEvent(btn_node, callback , CCControlEventTouchUpInside)
    if btn_title_text ~= nil then
        --btn_node:setTitleForState(btn_title_text, CCControlStateNormal)
        --btn_node:setTitleForState(btn_title_text, CCControlStateHighlighted)
        --btn_node:setTitleForState(btn_title_text, CCControlStateDisabled)    
    end
end