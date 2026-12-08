module("ui_ninjaTestIntegralAwardListCell", package.seeall)
baseClass(layer_base_t, ui_ninjaTestIntegralAwardListCell)

local CARD_INFO = {
    [1] = { "Struct_Ninjainfo", "m_ninjadesc" },
    [2] = { "Struct_Equipmentinfo", "m_equipdesc" },
    [4] = { "Struct_Ninjutsuinfo", "m_descinfo" },
}

function init(self, data, cellSize, parent)
    layer_base_t.init(self, true, { name = "sub_ui/NinjaTestIntegralAwardListCellView.ccbi", size = cellSize })
    local proxy = self.proxy_
    if not proxy then return end

    local randomNinja = data.card_type == 1 and data.card_id == 0
    local spec = CARD_INFO[data.card_type]
    local info = not randomNinja and spec and DataMgr.GetDataByID(spec[1], data.card_id)
    local desc = randomNinja and "随机获得一张五星稀有忍者卡" or (info and info[spec[2]] or "")
    local icon, frame
    if info then
        icon, frame = rl_get_iconsprite(1, data.card_type, E_FRAMETYPE_SMALL, data.card_id, true)
    elseif randomNinja then
        frame = rl_get_frameicon(E_FRAMETYPE_SMALL, 5)
    end
    local iconNode = getSpriteFromCCB(proxy, "sprite_item_icon")
    if icon then
        iconNode:setDisplayFrame(icon)
        if data.card_type == 1 then iconNode:setScale(0.85) end
    else
        iconNode:setVisible(false)
    end
    local frameNode = getSpriteFromCCB(proxy, "sprite_item_frame")
    if frame then frameNode:setDisplayFrame(frame) end
    if randomNinja then
        local label = CCLabelTTF:create("?", "Arial-BoldMT", 32)
        local size = frameNode:getContentSize()
        label:setPosition(ccp(size.width / 2, size.height / 2))
        frameNode:addChild(label)
    end

    getLabelTTFFromCCB(proxy, "text_item_name"):setString(data.reward_name)
    getLabelTTFFromCCB(proxy, "text_item_desc"):setString(desc)
    getLabelTTFFromCCB(proxy, "text_exchange_desc"):setString(localizable.ui_ninjaTest_exchange_desc)
    getLabelBMFontFromCCB(proxy, "text_integral_num"):setString(tostring(data.score))
    for _, key in ipairs({ "text_item_num", "text_gold_num", "text_silver_num" }) do
        getLabelBMFontFromCCB(proxy, key):setVisible(false)
    end
    for _, key in ipairs({ "sprite_gold", "sprite_silver", "sprite_piece_tip" }) do
        getSpriteFromCCB(proxy, key):setVisible(false)
    end

    local detail = getButtonFromCCB(proxy, "btn_item")
    if info then
        detail:setTouchEnabled(true)
        detail:setTouchPriority(kCCMenuHandlerPriority - 4)
        proxy:handleButtonEvent(detail, function()
            CGameObjElement:ShowCommonItemDetail(1, data.card_type, data.card_id, desc)
        end, CCControlEventTouchUpInside)
    end
    local exchange = getButtonFromCCB(proxy, "btn_exchange")
    exchange:setTouchEnabled(randomNinja or info ~= nil and info ~= false)
    exchange:setTouchPriority(kCCMenuHandlerPriority - 4)
    proxy:handleButtonEvent(exchange, function()
        if randomNinja or info then parent:confirmExchange(data) end
    end, CCControlEventTouchUpInside)
end

function onNodeCleanup(self)
    if self.proxy_ then
        self.proxy_:release()
        self.proxy_ = nil
    end
    layer_base_t.onNodeCleanup(self)
end
