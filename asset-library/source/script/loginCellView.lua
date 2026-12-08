require "util/localizable"

loginCellView=class(
		"loginCellView",
    function()
        return LuaSubView:create() 
    end
)

loginCellView.m_index=0;

function loginCellView:create()
	local view = loginCellView.new();
	view:SetClearPlist(false);
	return view;
end

function loginCellView:loadCCBI()
	self:LoadCCBI("activity/ActivityCardView.ccbi",self.m_cellsize);
end

local function showRewardSlot(view, index, amount, name, plist, frameName)
	local label = tolua.cast(view:getNode("label_item_name"..index), "CCLabelTTF")
	local sprite = tolua.cast(view:getNode("sprite_item"..index), "CCSprite")
	local visible = amount > 0
	label:setVisible(visible)
	sprite:setVisible(visible)
	if visible then
		label:setString(string.format("%s*%d", name, amount))
		local cache = CCSpriteFrameCache:sharedSpriteFrameCache()
		cache:addSpriteFramesWithFile(plist)
		local frame = cache:spriteFrameByName(frameName)
		if frame ~= nil then
			sprite:setDisplayFrame(frame)
		end
	end
end

function loginCellView:initUI()
	local row = loginPackData[self.m_index+1]
	showRewardSlot(self, 1, row.cash or 0, "元宝", "props/props_037.plist", "props_037")
	showRewardSlot(self, 2, row.vipPoint or 0, "VIP经验", "ccbResources/vip_res.plist", "vip_1")
	for i = 3, 4 do
		self:getNode("label_item_name"..i):setVisible(false)
		self:getNode("sprite_item"..i):setVisible(false)
	end

	-- 隐藏旧的次日奖励角标。
	self:getNode("sprite_forsecond"):setVisible(false)
    --已領取圖標設置為不可見
    tolua.cast(self:getNode("sprite_hasgot"), "CCSprite"):setVisible(false)

	if loginData[self.m_index+1] == 0 then -- 可领取
		local program = CCShaderCache:sharedShaderCache():programForKey("ShaderPositionTextureColor")
		if program ~= nil then
			tolua.cast(self:getNode("sprite_btn_get"), "CCNode"):setShaderProgram(program)
		end
		tolua.cast(self:getNode("label_hasgot"), "CCLabelTTF"):setVisible(false)
		tolua.cast(self:getNode("label_get"), "CCLabelTTF"):setVisible(true)
	elseif loginData[self.m_index+1] == 1 then -- 不可领取
		local program = CCShaderCache:sharedShaderCache():programForKey("greysprite")
		if program ~= nil then
			tolua.cast(self:getNode("sprite_btn_get"), "CCNode"):setShaderProgram(program)
		end
		tolua.cast(self:getNode("label_hasgot"), "CCLabelTTF"):setVisible(false)
		tolua.cast(self:getNode("label_get"), "CCLabelTTF"):setVisible(true)
	else -- 已领取
		local program = CCShaderCache:sharedShaderCache():programForKey("greysprite")
		if program ~= nil then
			tolua.cast(self:getNode("sprite_btn_get"), "CCNode"):setShaderProgram(program)
		end
		tolua.cast(self:getNode("label_hasgot"), "CCLabelTTF"):setVisible(true)
		tolua.cast(self:getNode("label_get"), "CCLabelTTF"):setVisible(false)
		tolua.cast(self:getNode("node_btn_container"), "CCNode"):setVisible(false)
		tolua.cast(self:getNode("sprite_hasgot"), "CCSprite"):setVisible(true)
	end

	local tile = string.format(localizable.login_item_title_desc, tostring(self.m_index+1)) 
	tolua.cast(self:getNode("label_item_title"), "CCLabelTTF"):setString(tile)
	local subtitle = string.format(localizable.login_item_subtitle_desc, tostring(self.m_index+1))
	tolua.cast(self:getNode("label_item_subtitle"), "CCLabelTTF"):setString(subtitle)
	return nil
end

function loginCellView:setIndex(idx)
	self.m_index = idx;
end

function loginCellView:getIndex()
	return self.m_index;
end

function loginCellView:setCellSize(size)
	self.m_cellsize = size;
end


