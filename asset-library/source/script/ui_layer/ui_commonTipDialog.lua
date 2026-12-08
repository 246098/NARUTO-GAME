
module("ui_commonTipDialog", package.seeall)
baseClass(layer_base_t, ui_commonTipDialog)

--data = {title = "title", desc = "desc", callback = function}
function init(self, data)
	self.contentSize = GetMainMenu():GetModelLayer():getContentSize()
    local ccbiAttrTable = { name = "dlg_ui/CommonDialogView.ccbi", size = self.contentSize }
    layer_base_t.init(self, true, ccbiAttrTable)

    self.data = data

    self:init_ui()
    self:init_binding_event()
end

function init_ui(self)
    if self.proxy_ ~= nil then
        local proxy = self.proxy_
        self.btn_close = getButtonFromCCB(proxy, "closeButton")
        self.btn_confirm = getButtonFromCCB(proxy, "leftButton")
        self.btn_cancel = getButtonFromCCB(proxy, "rightButton")
        self.text_title = getLabelTTFFromCCB(proxy, "labelTitle")
        self.text_desc = getLabelTTFFromCCB(proxy, "labelDescription")

        self:refreshData()
    end
end

function refreshData(self)
    
    self.text_title:setString(self.data.title)
    self.text_desc:setString(self.data.desc)
end

function init_binding_event(self)
    if self.proxy_ ~= nil then
      
    local function CCLayerTouch(event, x, y)
        local rect = self.node_:boundingBox()
        rect.origin = ccp(0, 0)
        local p = self.node_:convertToNodeSpace(ccp(x, y))
        if event == "began" then
            if rect:containsPoint(p) == true then
                return true
            else
                return false
            end
        end
    end
    self.node_:setTouchEnabled(true)
    self.node_:registerScriptTouchHandler(CCLayerTouch, false, kCCMenuHandlerPriority - 1, true)      
        
    self:init_btn_binding_event(self.btn_confirm, 
        function (button, event)
            self.data.callback(1)
            self.node_:removeFromParentAndCleanup(true)
        end,
        ""
    )

    self:init_btn_binding_event(self.btn_cancel,
        function (button, event)
            self.data.callback(2)
            self.node_:removeFromParentAndCleanup(true)
        end,
        ""
    )

    self:init_btn_binding_event(self.btn_close,
        function (button, event)
            self.data.callback(3)
            self.node_:removeFromParentAndCleanup(true)
        end,
        ""
    )
    end
end

function onNodeCleanup(self)
    if self.proxy_ then
        self.proxy_:release()
    end
    layer_base_t.onNodeCleanup(self)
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