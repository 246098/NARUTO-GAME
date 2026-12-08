-- ============================================================
-- activityUiKit.lua —— 「交易」「账号继承」两个活动页共用的 UI / 请求小工具
--
-- 外观完全按新版图（D:\ZAI\hydr\新版图\*.png）出的素材：
--   ccbResources/ui_trade_panel.png        600×880 深紫面板（金边）
--   ccbResources/ui_trade_dialog.png       480×330 确认弹窗
--   ccbResources/ui_trade_row.png          544×78  行底
--   ccbResources/ui_trade_input.png        300×50  输入框底
--   ccbResources/ui_trade_btn_{red,gold,gray}.png (+_d 按下态) 150×54
--   ccbResources/ui_trade_btn_red_big.png  340×84（继承按钮）
-- 素材由 work/make_trade_ui_assets.py 生成，改配色重跑即可。
--
-- 引擎注意：这个 2.x 绑定里 CCScale9Sprite 的 setContentSize/setPreferredSize 会抛异常，
-- 所以按钮一律用 CCMenuItemSprite + 定尺寸 PNG，不缩放。
-- ============================================================
require "RLRequest"

activityUiKit = activityUiKit or {}
local K = activityUiKit

K.FONT = "Arial-BoldMT"
K.CREAM = ccc3(255, 243, 214)
K.GOLD = ccc3(240, 205, 132)
K.DIM = ccc3(198, 176, 152)
K.DARK = ccc3(66, 34, 12)
K.RED_TXT = ccc3(255, 246, 224)

function K.uid()
	local pd = CPlayerDataMgr:instance():GetPlayerInfoData()
	return pd and pd.m_uid or 0
end

function K.tip(msg)
	local ok = pcall(function() GetMainMenu():ShowTextTip(tostring(msg), -1) end)
	if not ok then cclog("uiKit.tip: %s", tostring(msg)) end
end

function K.win()
	return CCDirector:sharedDirector():getWinSize()
end

-- ---------------- 通用控件 ----------------
function K.sprite(parent, file, x, y, z, anchor)
	local sp = CCSprite:create(file)
	if sp == nil then return nil end
	sp:setAnchorPoint(ccp(anchor and anchor[1] or 0.5, anchor and anchor[2] or 0.5))
	sp:setPosition(ccp(x, y))
	parent:addChild(sp, z or 2)
	return sp
end

function K.label(parent, txt, size, x, y, anchor, color)
	local lb = CCLabelTTF:create(tostring(txt or ""), K.FONT, size)
	lb:setAnchorPoint(ccp(anchor and anchor[1] or 0.5, anchor and anchor[2] or 0.5))
	lb:setPosition(ccp(x, y))
	if color then lb:setColor(color) end
	parent:addChild(lb)
	return lb
end

-- 整页遮罩（8×8 半透明黑，拉伸铺满）
function K.veil(parent, alpha, z)
	local win = K.win()
	local sp = K.sprite(parent, "ccbResources/ui_black_70.png", 0, 0, z or 1, { 0, 0 })
	if sp == nil then return nil end
	local sz = sp:getContentSize()
	sp:setScaleX(win.width / sz.width)
	sp:setScaleY(win.height / sz.height)
	sp:setOpacity(alpha or 150)
	return sp
end

function K.panel(parent, x, y, z)
	return K.sprite(parent, "ccbResources/ui_trade_panel.png", x, y, z or 2)
end

function K.dialog_panel(parent, x, y, z)
	return K.sprite(parent, "ccbResources/ui_trade_dialog.png", x, y, z or 2)
end

-- 返回 宽, 高, 顶部被顶栏挡住的像素数（inset）
-- 活动子菜单容器比可视区高：顶部有一段被顶栏盖住，排版要从 H-inset 往下算。
function K.area()
        -- 返回：屏幕宽/高 + ActivitySubMenuView 原点在屏幕坐标里的偏移 (ox, oy)。
        -- 真机 2026-11-29：容器 contentSize 虽然是整屏(686x1220)，原点却在 (-52,196)，
        -- 旧代码按 contentSize 铺满 → 整页往左上跑，标题顶出屏幕、左侧文字被切。
        -- open() 里 layer:setPosition(-ox,-oy) 把坐标系拉回屏幕即可。
        local win = K.win()
        local W, H = win.width, win.height
        if type(W) ~= "number" or type(H) ~= "number" or W <= 0 or H <= 0 then
                W, H = 686, 1220
        end
        local ox, oy = 0, 0
        pcall(function()
                local c = tolua.cast(GetMainMenu():GetActivitySubMenuView(), "CCLayer")
                if c == nil then return end
                local wp = c:convertToWorldSpace(ccp(0, 0))
                if wp ~= nil and type(wp.x) == "number" and type(wp.y) == "number" then
                        ox, oy = wp.x, wp.y
                end
                local sz = c:getContentSize()
                local cp = c:getPosition()
                local ap = c:getAnchorPoint()
                cclog("[kt] area win=%.0fx%.0f wp=%.1f,%.1f size=%.1f,%.1f pos=%.1f,%.1f anc=%.2f,%.2f sc=%.3f",
                      W, H, wp and wp.x or -1, wp and wp.y or -1,
                      sz.width, sz.height, cp.x, cp.y, ap.x, ap.y, c:getScale())
        end)
        return W, H, ox, oy
end

--: 面板离屏幕四边的距离：上下要躲开 top bar / 底部页签栏，否则标题和说明看不见。
K.PAD_X, K.PAD_TOP, K.PAD_BOTTOM = 26, 84, 166

--: 面板矩形（屏幕坐标）：x0, y0, w, h
function K.frame()
        local W, H = K.area()
        return K.PAD_X, K.PAD_BOTTOM, W - K.PAD_X * 2, H - K.PAD_TOP - K.PAD_BOTTOM
end

--: 把 ui_trade_panel.png 撑满指定矩形（屏幕坐标）
function K.panel_at(parent, x0, y0, w, h, z)
        -- z 默认 -1：面板必须垫在最底下，否则 K.label（默认 z=0）会被它盖住
        local sp = K.sprite(parent, "ccbResources/ui_trade_panel.png", x0 + w / 2, y0 + h / 2, z or -1)
        if sp == nil then return nil end
        -- 源图固定 600x880：不要用 getContentSize()（新建 sprite 时可能还是 0）
        sp:setScaleX(w / 600)
        sp:setScaleY(h / 880)
        return sp
end

--: 把 layer 的原点校准到屏幕左下角（子节点之后全部用屏幕坐标）。
--  ActivitySubMenuView 在这个包里拿不到真实世界坐标（convertToWorldSpace 恒为 0），
--  所以用真机量出来的固定补偿：内容往右 40、往下 148（设计像素，686x1220 设计分辨率下）。
K.OFF_X, K.OFF_Y = 40, -148

function K.align_to_screen(layer)
        if layer == nil then return end
        layer:setPosition(ccp(K.OFF_X, K.OFF_Y))
end

function K.background(parent, z, w, h)
	local W, H = w, h
	if W == nil or H == nil then
		W, H = K.area()
	end
	local sp = K.sprite(parent, "ccbResources/ui_trade_panel.png", W / 2, H / 2, z or 2)
	if sp == nil then return nil end
	local sz = sp:getContentSize()
	sp:setScaleX(W / sz.width)
	sp:setScaleY(H / sz.height)
	return sp
end

function K.row(parent, x, y, z, width)
	local win = K.win()
	local w = width or (win.width - 40)
	local sp = K.sprite(parent, "ccbResources/ui_trade_row.png", x, y, z or 3)
	if sp == nil then return nil end
	-- 源图固定 544x78
	sp:setScaleX(w / 544)
	return sp
end

-- style: "red" / "gold" / "gray" / "red_big"
local BTN_ASSET = {
	red = { 'ccbResources/ui_trade_btn_red.png', 'ccbResources/ui_trade_btn_red_d.png', 150, 54 },
	gold = { 'ccbResources/ui_trade_btn_gold.png', 'ccbResources/ui_trade_btn_gold_d.png', 150, 54 },
	gray = { 'ccbResources/ui_trade_btn_gray.png', 'ccbResources/ui_trade_btn_gray_d.png', 150, 54 },
	red_big = { 'ccbResources/ui_trade_btn_red_big.png', 'ccbResources/ui_trade_btn_red_big_d.png', 340, 84 },
}

function K.button(parent, style, txt, x, y, cb, txtcolor)
	local cfg = BTN_ASSET[style] or BTN_ASSET.red
	local normal = CCSprite:create(cfg[1])
	local sel = CCSprite:create(cfg[2])
	if normal == nil then return nil end
	local item = CCMenuItemSprite:create(normal, sel or normal)
	local color = txtcolor
	if color == nil then
		color = (style == 'gold') and K.DARK or K.RED_TXT
	end
	local tl = CCLabelTTF:create(tostring(txt or ""), K.FONT, style == 'red_big' and 30 or 24)
	tl:setColor(color)
	tl:setPosition(ccp(cfg[3] / 2, cfg[4] / 2))
	tl:setTag(77)
	item:addChild(tl)
	item:setPosition(ccp(x, y))
	local menu = CCMenu:createWithItem(item)
	menu:setPosition(ccp(0, 0))
	parent:addChild(menu, 10)
	if cb then
		item:registerScriptTapHandler(function() cb(item) end)
	end
	return item
end

function K.set_btn_text(item, txt, color)
	if item == nil then return end
	local tl = item:getChildByTag(77)
	if tl ~= nil then
		tl:setString(tostring(txt or ""))
		if color then tl:setColor(color) end
	end
end

function K.set_btn_enabled(item, flag)
	if item == nil then return end
	pcall(function() item:setEnabled(flag and true or false) end)
end

-- 输入框：深色底图 + 透明 CCEditBox 叠在上面 + 自绘文字
--
-- ⚠ 这版客户端（cocos2d-x 2.x 魔改）里 CCEditBox 的文字**不会回写**：
-- 系统输入法里打的字只在原生输入框里，游戏内 label 一直是空的；按「确定」
-- 收回键盘后连 getText() 都拿不到（用户 2026-11-30 报「交易不能输入对方名字」）。
-- 所以这里挂 registerScriptEditBoxHandler 把文字存进 K.inputs[eb]，再自己画一个
-- CCLabelTTF 显示；调用方用 K.input_text(eb) 取最新值。
K.inputs = K.inputs or {}
K.input_labels = K.input_labels or {}

function K.input_text(eb)
	if eb == nil then return "" end
	return K.inputs[eb] or ""
end

--: 外部写入输入框（选了收礼人后把完整昵称回填）。原生 EditText 的文本同步不回来，
--: 所以只保证 K.inputs + 自绘 label 一致；setText 失败也无所谓。
function K.set_input_text(eb, txt)
	if eb == nil then return end
	txt = tostring(txt or "")
	K.inputs[eb] = txt
	local lb = K.input_labels[eb]
	if lb ~= nil then pcall(function() lb:setString(txt) end) end
	pcall(function() eb:setText(txt) end)
end

function K.input(parent, x, y, placeholder, maxlen, w, onReturn, onChange)
	w = w or 300
	K.sprite(parent, "ccbResources/ui_trade_input.png", x, y, 3)
	local eb = nil
	pcall(function()
		local dummy = CCScale9Sprite:createWithSpriteFrameName("com_bk_frame_05")
		eb = CCEditBox:create(CCSizeMake(w, 50), dummy)
		pcall(function() dummy:setVisible(false) end)
	end)
	if eb == nil then
		return { getText = function() return "" end, setText = function() end }
	end
	eb:setPosition(ccp(x, y))
	eb:setAnchorPoint(ccp(0.5, 0.5))
	eb:setMaxLength(maxlen or 20)
	eb:setPlaceHolder(placeholder or "")
	eb:setInputMode(kEditBoxInputModeSingleLine)
	eb:setReturnType(kKeyboardReturnTypeDone)
	pcall(function() eb:setFont(K.FONT, 18) end)
	pcall(function() eb:setFontSize(18) end)
	eb:setFontColor(K.CREAM)
	eb:setTouchPriority(kCCMenuHandlerPriority - 1)
	eb:setTouchEnabled(true)
	parent:addChild(eb, 10)

	-- 自绘文字（CCEditBox 自带的 label 不更新），z=11 盖在输入框上面；
	-- 底图是浅米色，文字必须用深色才看得见
	local lb = CCLabelTTF:create("", K.FONT, 18)
	lb:setAnchorPoint(ccp(0.5, 0.5))
	lb:setPosition(ccp(x, y))
	lb:setColor(K.DARK)
	parent:addChild(lb, 11)

	K.inputs[eb] = ""
	K.input_labels[eb] = lb
	local function sync(txt)
		txt = tostring(txt or "")
		K.inputs[eb] = txt
		pcall(function() lb:setString(txt) end)
	end
	pcall(function()
		eb:registerScriptEditBoxHandler(function(event, sender)
			local txt = K.inputs[eb] or ""
			pcall(function() txt = sender:getText() or txt end)
			cclog("[uiKit] editbox %s text=%s", tostring(event), tostring(txt))
			if event == "changed" or event == "return" or event == "ended" then
				sync(txt)
			end
			-- changed：边打边回调（打一个字就搜）；有的输入法只在按确定时一起到，
			-- 所以 onReturn 里调用方还会再查一次，两边用 key 去重。
			if event == "changed" and onChange then
				pcall(onChange, K.inputs[eb] or "")
			end
			if event == "return" and onReturn then
				pcall(onReturn, K.inputs[eb] or "")
			end
		end)
	end)
	return eb
end

-- ---------------- 请求 ----------------
--: silent=true 用于「边打边搜」这类高频小请求：不弹/不关 loading，失败也交给调用方自己提示。
function K.request(cgi, cmd, kvs, handler, silent)
	local urlpath = GetUrlNormalHeader(K.uid(), 1, cgi)
	urlpath = AddData(urlpath, "Cmd", cmd)
	for i = 1, #(kvs or {}) do
		urlpath = AddData(urlpath, kvs[i][1], kvs[i][2])
	end
	local p = CCPoint:new()
	p.x = 0
	p.y = 0
	if not silent then
		pcall(function() GetMainMenu():ShowLoadingDlg() end)
	end
	CCHttpRequest:openWithUserData(urlpath, kHttpPost, p, "query=param1&other=params"):sendWithHandler(
	function(res, hnd)
		if not silent then
			pcall(function() GetMainMenu():CloseLoadding() end)
		end
		local ok, err = pcall(function()
			local data = res:getResponseData()
			local root = xml.parse(data):find("RENLONG")
			if root ~= nil and handler then
				handler(root)
			end
		end)
		if not ok then
			cclog("uiKit.request %s/%s error: %s", tostring(cgi), tostring(cmd), tostring(err))
			K.tip("操作失败，请稍后再试")
		end
	end)
end

function K.attr(node, key, default)
	if node == nil then return default end
	local v = node[key]
	if v == nil then return default end
	return v
end

-- LuaXml 的 find() 只返回第一个匹配；同级列表要自己遍历（数字下标=子节点，[0]=标签）
function K.children(node, tag)
	local out = {}
	if node == nil then return out end
	for i = 1, #node do
		local v = node[i]
		if type(v) == "table" and (tag == nil or v[0] == tag) then
			out[#out + 1] = v
		end
	end
	return out
end
