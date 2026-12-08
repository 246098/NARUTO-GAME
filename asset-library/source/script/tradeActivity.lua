-- ============================================================
-- tradeActivity.lua —— 活动「交易」（玩家之间赠送道具）
--
-- 协议：server/sys_trade.py（rl_x_trade）
--   Cmd=1 Key=<昵称，打一个字即可> 查收礼人（回最多 20 条，客户端列出来点选；
--         纯数字同时按角色 ID 前缀查。玩家看不到别人的 ID，昵称才是唯一标识）
--   Cmd=3 Key=<卡名或卡id>    我背包里能送的忍者卡
--   Cmd=2 TargetID+Kind+UID   赠送（先弹「是否赠送该道具」确认）
--
-- 页面铺满整个可视区（不留黑边），坐标全部按 win 现算。
-- 素材：ccbResources/ui_trade_*.png（work/make_trade_ui_assets.py 生成）。
-- ============================================================
require "activityUiKit"

tradeActivity = tradeActivity or {}
local T = tradeActivity
local K = activityUiKit

local ROW_H = 100

local root_ = nil
local target_id_ = 0
local target_nick_ = ""
local rows_node_ = nil
local target_lb_ = nil
local footer_lb_ = nil
local target_box_ = nil
local last_key_ = nil
local WIN_W, WIN_H, WIN_INS = 686, 1220, 0
local TOP_Y = 1220

local function clear_rows()
	if rows_node_ ~= nil then
		rows_node_:removeAllChildrenWithCleanup(true)
	end
end

local function set_target(nid, nick)
	target_id_ = tonumber(nid) or 0
	target_nick_ = tostring(nick or "")
	if target_lb_ ~= nil then
		if target_id_ > 0 then
			target_lb_:setString("收礼人：" .. target_nick_)
			target_lb_:setColor(K.GOLD)
		else
			target_lb_:setString("还没选收礼人：上面输入对方昵称（打一个字就列出匹配的玩家）")
			target_lb_:setColor(K.DIM)
		end
	end
end

-- ---------------- 确认弹窗 ----------------
local function confirm_give(item)
	local AW, AH = K.area()
	local dlg = CCLayer:create()
	K.veil(dlg, 180, 1)
	local panel = K.dialog_panel(dlg, AW / 2, AH / 2, 2)
	if panel == nil then
		K.tip("界面资源缺失")
		return
	end
	local DW, DH = 480, 330
	K.label(panel, "是否赠送该道具", 24, DW / 2, DH - 44, nil, K.CREAM)
	K.label(panel, tostring(item.name), 26, DW / 2, DH - 100, nil, K.GOLD)
	K.label(panel, tostring(item.kind) .. " · Lv." .. tostring(item.level or 1), 17,
		DW / 2, DH - 136, nil, K.DIM)
	K.label(panel, "收礼账号：" .. target_nick_, 18, DW / 2, DH - 170, nil, K.GOLD)
	K.label(panel, "送出后从背包移除，对方要去「领奖中心」领取", 15,
		DW / 2, DH - 202, nil, ccc3(226, 150, 140))
	K.button(panel, "gray", "取消", DW / 2 - 90, 62, function()
		dlg:removeFromParentAndCleanup(true)
	end)
	K.button(panel, "red", "赠送", DW / 2 + 90, 62, function()
		K.request("rl_x_trade", 2,
			{ { "TargetID", target_id_ }, { "Kind", item.kind_key or "card" },
			  { "UID", item.uid } },
			function(root)
				local code = tostring(K.attr(root, "code", "0"))
				if code ~= "0" then
					K.tip(tostring(K.attr(root, "message", "赠送失败")))
					return
				end
				K.tip("已送给 " .. target_nick_ .. "，他可在「领奖中心」领取")
				dlg:removeFromParentAndCleanup(true)
				T.refresh()
			end)
	end)
	root_:addChild(dlg, 30)
end

-- ---------------- 列表 ----------------
local function render_items(items)
    clear_rows()
    if rows_node_ == nil then return end
    local PX, PY, PW, PH = K.frame()
    local top = PY + PH - 268
    local maxrows = math.max(1, math.floor((top - (PY + 96)) / ROW_H))
    if items == nil or #items == 0 then
            K.label(rows_node_, "没有可赠送的道具（只能送 Lv.1 的攻卡 / 防卡 / 忍术卡 / 武器卡）", 18,
                    PX + PW / 2, top - 60, nil, K.DIM)
            if footer_lb_ ~= nil then footer_lb_:setString("") end
            return
    end
    for i = 1, math.min(#items, maxrows) do
            local it = items[i]
            local cy = top - (i - 1) * ROW_H - 44
            K.row(rows_node_, PX + PW / 2, cy, 3, PW - 28)
            K.label(rows_node_, tostring(it.name), 22, PX + 30, cy + 16, { 0, 0.5 }, K.CREAM)
            K.label(rows_node_, tostring(it.kind) .. " · Lv." .. tostring(it.level or 1), 16,
                    PX + 30, cy - 14, { 0, 0.5 }, K.DIM)
            K.button(rows_node_, "red", "赠送", PX + PW - 28 - 75, cy, function()
                    if target_id_ <= 0 then
                            K.tip("请先在上方输入收礼人昵称，再从列表里点「选择」")
                            return
                    end
                    confirm_give(it)
            end)
    end
    if footer_lb_ ~= nil then
            if #items > maxrows then
                    footer_lb_:setString(string.format("共 %d 件可送，这里只显示 %d 件，可用搜索缩小范围", #items, maxrows))
            else
                    footer_lb_:setString("只有背包里没升级过的攻卡 / 防卡 / 忍术卡 / 武器卡可以赠送")
            end
    end
end

-- ---------------- 查人（客户端看不到别人的 ID，只能按昵称） ----------------
local function render_targets(rows, key)
	clear_rows()
	if rows_node_ == nil then return end
	local PX, PY, PW, PH = K.frame()
	local top = PY + PH - 268
	local maxrows = math.max(1, math.floor((top - (PY + 96)) / ROW_H))
	if rows == nil or #rows == 0 then
		K.label(rows_node_, "没有昵称含「" .. tostring(key) .. "」的玩家，换个字再试", 18,
			PX + PW / 2, top - 60, nil, K.DIM)
		if footer_lb_ ~= nil then footer_lb_:setString("") end
		return
	end
	for i = 1, math.min(#rows, maxrows) do
		local it = rows[i]
		local cy = top - (i - 1) * ROW_H - 44
		K.row(rows_node_, PX + PW / 2, cy, 3, PW - 28)
		K.label(rows_node_, tostring(it.nick), 24, PX + 30, cy + 15, { 0, 0.5 }, K.CREAM)
		K.label(rows_node_, "Lv." .. tostring(it.level or 1), 16, PX + 30, cy - 17, { 0, 0.5 }, K.DIM)
		K.button(rows_node_, "gold", "选择", PX + PW - 28 - 75, cy, function()
			set_target(it.id, it.nick)
			last_key_ = tostring(it.nick)
			if target_box_ ~= nil then K.set_input_text(target_box_, it.nick) end
			K.tip("收礼人：" .. tostring(it.nick))
			T.refresh()
		end)
	end
	if footer_lb_ ~= nil then
		if #rows > maxrows then
			footer_lb_:setString(string.format(
				"找到 %d 个玩家，这里只显示 %d 个，多打一个字缩小范围", #rows, maxrows))
		else
			footer_lb_:setString(string.format(
				"找到 %d 个玩家：点「选择」设为收礼人，再挑要送的道具", #rows))
		end
	end
end

local function query_target(key, force)
	key = tostring(key or "")
	if key == "" then
		K.tip("请输入对方昵称")
		return
	end
	-- 这个引擎的 changed 事件会反复发同一段文本（实测每 1~2 秒一次），
	-- 所以同一个 Key 只查一次；「查询」按钮 / 键盘确定传 force=true 强制重查。
	if not force and key == last_key_ then
		return
	end
	last_key_ = key
	K.request("rl_x_trade", 1, { { "Key", key } }, function(root)
		local code = tostring(K.attr(root, "code", "0"))
		if code ~= "0" then
			K.tip(tostring(K.attr(root, "message", "没有找到这个玩家")))
			set_target(0, "")
			render_targets({}, key)
			return
		end
		local arr = K.children(root:find("targetlist"), "target")
		local rows = {}
		for i = 1, #arr do
			rows[#rows + 1] = {
				id = tonumber(K.attr(arr[i], "id", 0)) or 0,
				nick = K.attr(arr[i], "nick", ""),
				level = tonumber(K.attr(arr[i], "level", 1)) or 1,
			}
		end
		render_targets(rows, key)
	end)
end

-- 注意：**不要**用 changed 事件做「边打边搜」——这个引擎的 changed 会反复触发，
-- 而且 scheduleScriptFunc(…, interval, false) 是**永久重复**的定时器（不是一次），
-- 两者叠加会变成每秒一次 Cmd=1 刷屏（2026-11-30 实测）。搜索只靠「查询」按钮
-- 和键盘确定（return）触发。

function T.refresh()
	K.request("rl_x_trade", 3, {}, function(root)
		local code = tostring(K.attr(root, "code", "0"))
		if code ~= "0" then
			K.tip(tostring(K.attr(root, "message", "读取背包失败")))
			return
		end
		local arr = K.children(root:find("giftlist"), "item")
		local items = {}
		for i = 1, #arr do
			items[#items + 1] = {
				uid = tonumber(K.attr(arr[i], "uid", 0)) or 0,
				name = K.attr(arr[i], "name", ""),
				kind = K.attr(arr[i], "kind", "忍者卡"),
				level = tonumber(K.attr(arr[i], "level", 1)) or 1,
				kind_key = K.attr(arr[i], "k", "card"),
			}
		end
		render_items(items)
	end)
end

-- ---------------- 页面 ----------------
function T.open()
    cclog("[trlua] trade open enter, root=%s", tostring(root_ ~= nil))
    -- 每次都重建：切页签离开时游戏未必真把 layer 摘掉（父节点还在只是不可见），
    -- 所以先删旧页面再开新的，保证「第二次点图标」也能出来。
    if root_ ~= nil then
            pcall(function() root_:removeFromParentAndCleanup(true) end)
            root_ = nil
    end
    rows_node_ = nil
    footer_lb_ = nil
    target_lb_ = nil
    target_box_ = nil
    last_key_ = nil
    value_lbs_ = {}
    btn_ = nil

    local W, H, OX, OY = K.area()
    cclog("trade area %.0fx%.0f off=%.0f,%.0f", W, H, OX or 0, OY or 0)
    local layer = CCLayer:create()
    layer:setPosition(ccp(-(OX or 0), -(OY or 0)))
    WIN_W, WIN_H = W, H

    local PX, PY, PW, PH = K.frame()
    local panel = K.panel_at(layer, PX, PY, PW, PH, -1)
    if panel == nil then
            K.tip("面板素材缺失")
            return
    end
    local top = PY + PH

    K.label(layer, "交易", 34, PX + PW / 2, top - 46, nil, K.CREAM)
    K.label(layer, "输入对方昵称（打一个字就会列出匹配的玩家），选中后再挑要送的道具", 15,
            PX + PW / 2, top - 84, nil, K.DIM)

    -- 赠送对象：左边标签、中间输入框、右边按钮，三段都对齐面板内边距
    local padL, padR, labW, btnW, gap = 24, 24, 88, 150, 14
    local boxW = PW - padL - labW - gap - btnW - padR
    local boxX = PX + padL + labW + boxW / 2
    local btnX = PX + PW - padR - btnW / 2

    local y1 = top - 150
    K.label(layer, "赠送对象", 20, PX + padL, y1, { 0, 0.5 }, K.GOLD)
    -- 按键盘「确定」或点「查询」才发 Cmd=1（changed 会反复触发，不能拿来搜）。
    -- CCEditBox 的文本要自己同步，见 K.input。
    target_box_ = K.input(layer, boxX, y1, "", 20, boxW, function(text)
            query_target(text, true)
    end)
    K.button(layer, "gold", "查询", btnX, y1, function()
            query_target(K.input_text(target_box_), true)
    end)
    target_lb_ = K.label(layer, "", 16, PX + padL, y1 - 42, { 0, 0.5 }, K.DIM)

    local y2 = y1 - 96
    K.label(layer, "搜索道具", 20, PX + padL, y2, { 0, 0.5 }, K.GOLD)
    local item_box = K.input(layer, boxX, y2, "", 20, boxW)
    K.button(layer, "gold", "搜索", btnX, y2, function()
            K.request("rl_x_trade", 3, { { "Key", K.input_text(item_box) } }, function(root)
                    local code = tostring(K.attr(root, "code", "0"))
                    if code ~= "0" then
                            K.tip(tostring(K.attr(root, "message", "搜索失败")))
                            return
                    end
                    local arr = K.children(root:find("giftlist"), "item")
                    local items = {}
                    for i = 1, #arr do
                            items[#items + 1] = {
                                    uid = tonumber(K.attr(arr[i], "uid", 0)) or 0,
                                    name = K.attr(arr[i], "name", ""),
                                    kind = K.attr(arr[i], "kind", "忍者卡"),
                                    level = tonumber(K.attr(arr[i], "level", 1)) or 1,
                            }
                    end
                    render_items(items)
            end)
    end)

    rows_node_ = CCLayer:create()
    rows_node_:setPosition(ccp(0, 0))
    layer:addChild(rows_node_, 5)

    footer_lb_ = K.label(layer, "列表只显示没升级过的攻卡 / 防卡 / 忍术卡 / 武器卡", 14,
            PX + PW / 2, PY + 44, nil, K.DIM)
    K.label(layer, "神卡和升级过的不会出现在列表里（搜不到）", 14,
            PX + PW / 2, PY + 22, nil, K.DIM)

    AddViewToActivitySubMenu(layer)
    K.align_to_screen(layer)
    root_ = layer
    set_target(0, "")
    T.refresh()
end
