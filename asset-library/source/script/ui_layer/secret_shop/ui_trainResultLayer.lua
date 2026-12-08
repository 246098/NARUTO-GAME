--descriptioin:煉化結果界面
--company: xckoo
--author: chenchun
--date: 2014-3-17
---------------------------------------------
module("ui_trainResultLayer", package.seeall)
baseClass(layer_base_t, ui_trainResultLayer)

function init(self, data, twoRows)
	self.playerMgr_ = CPlayerDataMgr:instance()
	self.playerData_ = self.playerMgr_:GetPlayerInfoData()

	self.contentSize_ = CCDirector:sharedDirector():getWinSize()
	local ccbiAttrTable = {name="secretshop/trainSoulReward.ccbi", size=self.contentSize_}
	layer_base_t.init(self, true, ccbiAttrTable)

	self.data = data or {}
	self:init_ui(twoRows)
	self:init_binding_event()
end

function init_ui(self, twoRows)
	if self.proxy_ ~= nil then
		local slots, labels = {}, {}
		for i = 1, 4 do
			slots[i] = tolua.cast(self.proxy_:getNode("sprite_award_bk" .. i), "CCSprite")
			labels[i] = tolua.cast(self.proxy_:getNode("label_card_num" .. i), "CCLabelBMFont")
			labels[i]:setVisible(false)
		end
		if twoRows then
			local panel = slots[1]:getParent()
			local panelHeight = panel:getContentSize().height
			for i = 1, 4 do
				local slot = slots[i]
				local x = slot:getPositionX()
				local size = slot:getContentSize()
				local scale = math.min(1, 60 / size.height)
				slot:setScale(scale)
				slot:setPosition(x, panelHeight - 33)

				local lowerSlot = CCSprite:createWithSpriteFrameName("small_box_skill_01")
				local label = CCLabelBMFont:create("", "characters/number_24.fnt")
				lowerSlot:setAnchorPoint(ccp(0.5, 0.5))
				lowerSlot:setScale(scale)
				lowerSlot:setPosition(x, 39)
				label:setAnchorPoint(ccp(0.5, 0.5))
				label:setPosition(size.width * 0.5, -size.height * 0.172)
				label:setVisible(false)
				lowerSlot:addChild(label)
				panel:addChild(lowerSlot)
				slots[i + 4], labels[i + 4] = lowerSlot, label
			end
		end
		for i = 1, math.min(#self.data, #slots) do
			local award = self.data[i]
			local slot = slots[i]
			local icon = award.icon
			if award.frame ~= nil then
				slot:setDisplayFrame(award.frame)
			end
			local size = slot:getContentSize()
			local iconSize = icon:getContentSize()
			slot:addChild(icon, 0)
			icon:setPosition(size.width * 0.5, size.height * 0.5)
			icon:setAnchorPoint(ccp(0.5, 0.5))
			icon:setScale(math.min(83 / iconSize.width, 83 / iconSize.height))
			labels[i]:setPosition(size.width * 0.5, -size.height * 0.172)
			labels[i]:setString(tostring(award.num))
			labels[i]:setVisible(true)
		end
		self.closeButton =  tolua.cast(self.proxy_:getNode("closeButton"), "CCControlButton")
		self.btn_ok =  tolua.cast(self.proxy_:getNode("btn_ok"), "CCControlButton")
		self.node_container = tolua.cast(self.proxy_:getNode("node_container"), "CCNode")
	end
end

function init_binding_event(self)
	if self.proxy_ ~= nil then
		local function closeDlg()
			self.node_:removeFromParentAndCleanup(true)
		end
		self.closeButton:setTouchPriority(-10)
		self.btn_ok:setTouchPriority(-10)

		self.proxy_:handleControlEvent(self.closeButton, closeDlg, CCControlEventTouchUpInside)
		self.proxy_:handleControlEvent(self.btn_ok, closeDlg, CCControlEventTouchUpInside)

		local function CCLayerTouch(event, x, y)
			if event == "began" then			
				return true
			end
		end

		self.node_:setTouchEnabled(true)
		self.node_:registerScriptTouchHandler(CCLayerTouch, false, -6, true)
	end
end

function onNodeCleanup(self)
	if self.proxy_ then
    	self.proxy_:release()
    end
    layer_base_t.onNodeCleanup(self)
end