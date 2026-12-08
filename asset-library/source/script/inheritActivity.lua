-- ============================================================
-- inheritActivity.lua —— 活动「账号继承」
--
-- 把**账号级**的 累计充值 / VIP 经验与等级 / 永久卡 复制给当前新角色
-- （同账号换区），每个角色只能领一次，领过按钮变灰「已领取」。
--
-- 协议：server/sys_inherit.py（rl_x_inherit Cmd=1 状态 / Cmd=2 领取）
-- 版式见 D:\ZAI\hydr\新版图\inherit_page_mock.png / inherit_done_mock.png。
-- ============================================================
require "activityUiKit"

inheritActivity = inheritActivity or {}
local I = inheritActivity
local K = activityUiKit

local PW, PH = 600, 880

local root_ = nil
local btn_ = nil
local value_lbs_ = {}
local claimed_ = false

local function fmt_pay(v)
	local s = tostring(tonumber(v) or 0)
	local out = ""
	local cnt = 0
	for i = #s, 1, -1 do
		out = s:sub(i, i) .. out
		cnt = cnt + 1
		if cnt % 3 == 0 and i > 1 then
			out = "," .. out
		end
	end
	return "¥ " .. out
end

local function set_claimed(flag)
	claimed_ = flag and true or false
	K.set_btn_text(btn_, claimed_ and "已领取" or "继 承", claimed_ and ccc3(150, 140, 130) or nil)
	K.set_btn_enabled(btn_, not claimed_)
end

local function fill(node)
	if node == nil then return end
	local pay = K.attr(node, "pay", "0")
	local level = K.attr(node, "viplevel", "0")
	local point = K.attr(node, "vip_point", "0")
	local card = K.attr(node, "perm_card", "0")
	local cardnode = node:find("card")
	local cardname = K.attr(cardnode, "name", "")
	local active = tostring(K.attr(cardnode, "active", "0")) == "1"
	if value_lbs_[1] then value_lbs_[1]:setString(fmt_pay(pay)) end
	if value_lbs_[2] then
		value_lbs_[2]:setString("VIP " .. tostring(level) .. " · 经验 " .. tostring(point))
	end
	if value_lbs_[3] then
		if active and tostring(card) ~= "0" then
			value_lbs_[3]:setString("已激活（" .. tostring(cardname) .. "）")
		else
			value_lbs_[3]:setString("未激活")
		end
	end
	set_claimed(tostring(K.attr(node, "claimed", "0")) == "1")
end

local function load_status()
	K.request("rl_x_inherit", 1, {}, function(root)
		local code = tostring(K.attr(root, "code", "0"))
		if code ~= "0" then
			K.tip(tostring(K.attr(root, "message", "读取失败")))
			return
		end
		fill(root:find("inherit"))
	end)
end

function I.open()
    cclog("[trlua] inherit open enter, root=%s", tostring(root_ ~= nil))
    -- 每次都重建：切页签离开时游戏未必真把 layer 摘掉（父节点还在只是不可见），
    -- 所以先删旧页面再开新的，保证「第二次点图标」也能出来。
    if root_ ~= nil then
            pcall(function() root_:removeFromParentAndCleanup(true) end)
            root_ = nil
    end
    rows_node_ = nil
    footer_lb_ = nil
    target_lb_ = nil
    value_lbs_ = {}
    btn_ = nil
    btn_ = nil
    value_lbs_ = {}

    local W, H, OX, OY = K.area()
    cclog("inherit area %.0fx%.0f off=%.0f,%.0f", W, H, OX or 0, OY or 0)
    local layer = CCLayer:create()
    layer:setPosition(ccp(-(OX or 0), -(OY or 0)))

    local PX, PY, PW, PH = K.frame()
    local panel = K.panel_at(layer, PX, PY, PW, PH, -1)
    if panel == nil then
            K.tip("面板素材缺失")
            return
    end
    local top = PY + PH

    K.label(layer, "账号继承", 34, PX + PW / 2, top - 46, nil, K.CREAM)
    K.label(layer, "按累计充值 / VIP / 永久卡 领继承奖励，每种只能领一次", 15,
            PX + PW / 2, top - 84, nil, K.DIM)

    local rows = {
            { "累计充值", top - 176 },
            { "VIP 等级", top - 276 },
            { "永久卡", top - 376 },
    }
    value_lbs_ = {}
    for i = 1, #rows do
            local cy = rows[i][2]
            K.row(layer, PX + PW / 2, cy, 3, PW - 28)
            K.label(layer, rows[i][1], 18, PX + 30, cy + 18, { 0, 0.5 }, K.DIM)
            value_lbs_[i] = K.label(layer, "-", 24, PX + 30, cy - 14, { 0, 0.5 }, K.CREAM)
    end

    K.label(layer, "领到的奖励进领奖中心，回主界面点「领奖中心」领取", 17,
            PX + PW / 2, top - 460, nil, K.DIM)

    btn_ = K.button(layer, "red_big", "领取", PX + PW / 2, top - 540, function()
            if claimed_ then return end
            K.request("rl_x_inherit", 2, {}, function(root)
                    local code = tostring(K.attr(root, "code", "0"))
                    if code ~= "0" then
                            K.tip(tostring(K.attr(root, "message", "领取失败")))
                            return
                    end
                    fill(root:find("inherit"))
                    K.tip("领取成功，奖励已放进领奖中心")
            end)
    end)

    K.label(layer, "累计充值 / VIP / 永久卡 三项各领一次，领完不能重复领", 14,
            PX + PW / 2, PY + 44, nil, K.DIM)

    AddViewToActivitySubMenu(layer)
    K.align_to_screen(layer)
    root_ = layer
    load_status()
end
