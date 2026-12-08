-- 中忍考试选择界面
-- liyongkang
-- 2015-10-22
---------------------------------------------
module("ui_ninjaTestSelect", package.seeall)
baseClass(layer_base_t, ui_ninjaTestSelect)

require("ui_layer/ui_ninjaTestSelectCell")

require("util/localizable")
require("util/tools")


ninjaTestMySelectList = { }

function init(self, parent, my_list_info, my_list, is_attack)
    self.playerMgr_ = CPlayerDataMgr:instance()
    self.playerData_ = self.playerMgr_:GetPlayerInfoData()

    local winSize = CCDirector:sharedDirector():getWinSize()
    -- Load res
    local ccbiAttrTable = { name = "dlg_ui/NinjaTestSelect.ccbi", size = CCSizeMake(768, winSize.height) }

    layer_base_t.init(self, true, ccbiAttrTable)

    self.cellNodes = { }
    self.parent = parent

    self.my_list = tools.copyTab(my_list or {})
    ui_ninjaTestSelect.ninjaTestMySelectList = self.my_list
    self.is_attack = is_attack
    self:init_ui()
    self:loadData()
    self:refreshSelectedSlots()
    self:init_binding_event()
end


function init_ui(self)
    if self.proxy_ ~= nil then
        self.button_close = tolua.cast(self.proxy_:getNode("closeButton"), "CCControlButton")
        self.button_myhero = tolua.cast(self.proxy_:getNode("button_myhero"), "CCControlButton")
        self.button_ok = tolua.cast(self.proxy_:getNode("button_ok"), "CCControlButton")

        self.node_tablecontent = tolua.cast(self.proxy_:getNode("node_content"), "CCNode")
        self.node_cardcontent = tolua.cast(self.proxy_:getNode("node_cell"), "CCNode")

        for i = 1, 5 do
            self["sprite_icon_my_0" .. tostring(i)] = tolua.cast(self.proxy_:getNode("sprite_icon_my_0" .. tostring(i)), "CCSprite")
            -- 我方
            self["sprite_wuxing_my_0" .. tostring(i)] = tolua.cast(self.proxy_:getNode("sprite_wuxing_my_0" .. tostring(i)), "CCSprite")
            -- 五行
            self["sprite_gong_my_0" .. tostring(i)] = tolua.cast(self.proxy_:getNode("sprite_gong_my_0" .. tostring(i)), "CCSprite")
            -- 功防
            if self.is_attack == 0 then
                local frame1 = CCSpriteFrameCache:sharedSpriteFrameCache():spriteFrameByName("com_small_defense_icon")
                -- 防
                if frame1 ~= nil then
                    self["sprite_gong_my_0" .. tostring(i)]:setDisplayFrame(frame1)
                end
            else
                local frame1 = CCSpriteFrameCache:sharedSpriteFrameCache():spriteFrameByName("com_small_attack_icon")
                -- 功
                if frame1 ~= nil then
                    self["sprite_gong_my_0" .. tostring(i)]:setDisplayFrame(frame1)
                end
            end
            self["label_attack_my_0" .. tostring(i)] = tolua.cast(self.proxy_:getNode("label_attack_my_0" .. tostring(i)), "CCLabelBMFont")
            -- 攻击力
            self["sprite_dead_my_0" .. tostring(i)] = tolua.cast(self.proxy_:getNode("sprite_dead_my_0" .. tostring(i)), "CCSprite")

        end

        
    end
end


function loadData(self)
    self.m_playerDatas = { }
    self.array = { }

    self.m_playerDatas = self:getNinjaList()
    self.candidates = {}
    for _, entry in ipairs(self.m_playerDatas) do
        self.candidates[entry.guid] = entry
    end

    local number = 5
    local rowCount = math.modf(#self.m_playerDatas / number)
    if #self.m_playerDatas % number > 0 then
        rowCount = rowCount + 1
    end

    for i = 1, rowCount do
        self.array[i] = { }
        for j = 1, number do
            self.array[i][j] = self.m_playerDatas[number *(i - 1) + j]
        end
    end

    self:createRankTableView()
end

function getNinjaList(self)
    local ninjaList = {}
    local manager = CPlayerDataMgr:instance()
    for _, guid in ipairs(self.parent.exam_candidates) do
        local ninja = manager:GetObjectByID(guid)
        if ninja then
            local stats = self.parent.exam_values[guid]
            local value = stats and (self.is_attack == 1 and stats.attack or stats.defense)
            table.insert(ninjaList, { guid = guid, ninjainfo = ninja, status = self:findStatus(guid), attack = value or 0 })
        end
    end



    
    local SortFunc = function (a, b)
        if a.status == b.status then
            return a.attack > b.attack
        else
            return a.status < b.status
        end
    end

    table.sort(ninjaList, SortFunc)

    return ninjaList
end

function findStatus(self,bag_index)
    local status = 1

     for i = 1 ,#self.my_list do
        if tonumber(self.my_list[i]) == tonumber(bag_index) then
            status = 0
            break
        end
    end

    return status
end




function init_binding_event(self)
    if self.proxy_ ~= nil then
        -- 屏蔽下层的触摸
        local function CCLayerTouch(event)
            if event == "began" then
                return true
            end
        end
        self.node_:setTouchEnabled(true)
        self.node_:registerScriptTouchHandler(CCLayerTouch, false, kCCMenuHandlerPriority - 1, true)

        local function onBtnClose(btn)
            cclog("onBtnClose")
            self.node_:removeFromParentAndCleanup(true)
        end

        local function onBtnMyHero(btn)
            local guid = self.my_list[#self.my_list]
            if guid then self:toggleSelected(guid) end
        end

        local function onBtnOk(btn)
            self:submit_data()
        end

        self.button_close:setTouchPriority(kCCMenuHandlerPriority - 1)
        self.proxy_:handleButtonEvent(self.button_close, function(button, event)
            onBtnClose(button)
            return nil
        end , CCControlEventTouchUpInside)

        self.button_myhero:setTouchPriority(kCCMenuHandlerPriority - 1)
        self.proxy_:handleButtonEvent(self.button_myhero, function(button, event)
            onBtnMyHero(button)
            return nil
        end , CCControlEventTouchUpInside)

        self.button_ok:setTouchPriority(kCCMenuHandlerPriority - 1)
        self.proxy_:handleButtonEvent(self.button_ok, function(button, event)
            onBtnOk(button)
            return nil
        end , CCControlEventTouchUpInside)


        -- self.button_myhero
    end
end

function createRankTableView(self)
    -- body
    if self.rankTableView == nil then
        self.rank_cellsize = self.node_cardcontent:getContentSize()
        self.rank_tableContentSize = self.node_tablecontent:getContentSize()
        self:initRankTableHandle()
        self.rankTableView = LuaTableView:createWithHandler(self.rankTableViewHandler, CCSizeMake(self.rank_tableContentSize.width, self.rank_tableContentSize.height))
        self.rankTableView:setDirection(kCCScrollViewDirectionVertical)
        self.rankTableView:setVerticalFillOrder(kCCTableViewFillTopDown)
        self.rankTableView:setTouchPriority(kCCMenuHandlerPriority - 1)
        self.node_tablecontent:addChild(self.rankTableView)
    else
        self.rankTableView:reloadData()
    end
end

function initRankTableHandle(self)
    self.rankTableViewHandler = LuaEventHandler:create( function(fn, table, a1, a2, x, y)
        local r
        if fn == "cellSize" then
            r = self.rank_cellsize;
        elseif fn == "cellAtIndex" then
            local nodeLayer = createObj(ui_ninjaTestSelectCell, self.rank_cellsize, self.array[a1 + 1],self.is_attack)
            -- self.m_playerDatas[a1 + 1])
            self.cellNodes[a1 + 1] = nodeLayer
            if not a2 then
                a2 = CCTableViewCell:create()
                a2:addChild(nodeLayer.node_)
            else
                a2:removeAllChildrenWithCleanup(true)
                a2:addChild(nodeLayer.node_)
            end
            nodeLayer.node_:setTag(100);
            r = a2
        elseif fn == "numberOfCells" then
            r = #self.array
        elseif fn == "cellTouched" then
            -- A cell was touched, a1 is cell that be touched. This is not necessary.
            local cell_index = a1:getIdx() + 1
            local _layer = self.cellNodes[cell_index]

            -- 无法使用按钮 通过图片位置判断点击位置
            local index = 0
            for i = 1, 5 do
                local entry = self.array[cell_index][i]
                local node = _layer and _layer["node_hero_0" .. tostring(i)]
                if entry and node and self.m_touchPoint and node:boundingBox():containsPoint(self.m_touchPoint) then
                    self:toggleSelected(entry.guid)
                    break
                end
            end
            self.m_touchPoint = nil;

        elseif fn == "cellTouchBegan" then
            -- A cell is touching, a1 is cell, a2 is CCTouch
            self.m_touchPoint = a2:getLocation()
            local cell = self.cellNodes[a1:getIdx() + 1]
            self.m_touchPoint = cell.node_:convertToNodeSpace(self.m_touchPoint)
            r = true
        elseif fn == "cellTouchEnded" then
            -- A cell was touched, a1 is cell, a2 is CCTouch
            r = true
        elseif fn == "cellHighlight" then
            -- A cell is highlighting, coco2d-x 2.1.3 or above
        elseif fn == "cellUnhighlight" then
            -- A cell had been unhighlighted, coco2d-x 2.1.3 or above
        elseif fn == "cellWillRecycle" then
            -- A cell will be recycled, coco2d-x 2.1.3 or above	
        end
        return r
    end )
end

function toggleSelected(self, guid)
    if self.submitting or not self.candidates[guid] then return end
    local selected = self.my_list
    local index
    for i, current in ipairs(selected) do
        if tonumber(current) == guid then
            index = i
            break
        end
    end
    if index then
        table.remove(selected, index)
    elseif #selected < 5 then
        table.insert(selected, guid)
    else
        GetMainMenu():ShowTextTip(localizable.ui_ninjaTestSelect_text3, -1)
        return
    end

    for rowIndex, row in ipairs(self.array) do
        for column, entry in ipairs(row) do
            if entry.guid == guid then
                entry.status = self:findStatus(guid)
                local cell = self.cellNodes[rowIndex]
                if cell then cell:init_status(column) end
            end
        end
    end
    self:refreshSelectedSlots()
end

function refreshSelectedSlots(self)
    for slot = 1, 5 do
        self:setHide(slot)
        local entry = self.candidates[tonumber(self.my_list[slot])]
        if entry then
            self:init_ui_ext(slot, entry.ninjainfo, tostring(entry.attack))
        end
    end
end

function setHide(self, index)
    local i = index
    local spriteFrame = CCSpriteFrameCache:sharedSpriteFrameCache():spriteFrameByName("small_icon_frame_clickadd")
    if spriteFrame then
        self["sprite_icon_my_0" .. tostring(i)]:setDisplayFrame(spriteFrame)
    end
    self["sprite_wuxing_my_0" .. tostring(i)]:setVisible(false)
    self["sprite_gong_my_0" .. tostring(i)]:setVisible(false)
    self["label_attack_my_0" .. tostring(i)]:setVisible(false)
    self["sprite_dead_my_0" .. tostring(i)]:setVisible(false)
    self["sprite_icon_my_0" .. tostring(i)]:removeAllChildrenWithCleanup(true)
end


function init_ui_ext(self, i, ninjainfo_self, attack)

    self["sprite_wuxing_my_0" .. tostring(i)]:setVisible(true)
    self["sprite_gong_my_0" .. tostring(i)]:setVisible(true)
    self["label_attack_my_0" .. tostring(i)]:setVisible(true)

    local ninja_id = ninjainfo_self:GetDataID()

    local ninjainfo = DataMgr.GetDataByID("Struct_Ninjainfo", ninja_id)

    local pFrameSprite = CGameObjElement:GetNinjaFrame(E_FRAMETYPE_SMALL, ninjainfo.m_quality)
    if pFrameSprite then
        self["sprite_icon_my_0" .. tostring(i)]:setDisplayFrame(pFrameSprite)
    end

    local pIconFrame = CGameObjElement:GetNinjaIcon(E_FRAMETYPE_SMALL, ninjainfo.m_ninjaicon)
    local icon = self["sprite_icon_my_0" .. tostring(i)]
    if pIconFrame then
        local sprite = CCSprite:createWithSpriteFrame(pIconFrame)
        local size = icon:getContentSize()
        sprite:setPosition(ccp(size.width * 0.5, size.height * 0.5))
        icon:addChild(sprite)
    end

    local county_icon_index = ninjainfo_self:GetCardCamp()
    local frame1 = CCSpriteFrameCache:sharedSpriteFrameCache():spriteFrameByName(tools.getAttributeIcon(county_icon_index))
    if frame1 ~= nil then
        self["sprite_wuxing_my_0" .. tostring(i)]:setDisplayFrame(frame1)
    end

    self["label_attack_my_0" .. tostring(i)]:setString(attack)

end


function submit_data(self)
    if self.submitting then return end
    if #self.my_list == 0 then
        GetMainMenu():ShowTextTip(localizable.ui_ninjaTestMain_text5, -1)
        return
    end
    self.submitting = true
    local index_list = table.concat(self.my_list, "_")
    local urlpath = GetUrlNormalHeader(self.playerData_.m_uid, 2, "rl_x_exam")
    urlpath = AddData(urlpath, "card_index_list", index_list)   

    cclog("%s", urlpath)
    GetMainMenu():ShowLoadingDlg()
    CCHttpRequest:open(urlpath, kHttpPost, "query=param1&other=params"):sendWithHandler(
    function(res, hnd)
        GetMainMenu():CloseLoadding()
        self.submitting = false
        local resData = res:getResponseData()
        local code = res:getResponseCode()
        local xfile = xml.parse(resData)
        local item = xfile:find("RENLONG")
        if item == nil then
            return nil
        end
        -- cclog("rl_r_group_comm ret = %s", resData)
        local retcode = item.code
        if retcode == "0" then
            self.parent:setExamRoster(item, self.my_list)
            self.parent:init_my_info()
            self.node_:removeFromParentAndCleanup(true)
        else
            --GetMainMenu():ShowErrorTip(tonumber(retcode), -1)
            GetMainMenu():ShowTextTip(text.text_config[tonumber(retcode)].description, -1)
        end
    end )


end


function onNodeCleanup(self)
    -- cclog("onNodeCleanup")
    if self.proxy_ then
        self.proxy_:release()
    end
    ui_ninjaTestSelect.ninjaTestMySelectList = { }
    layer_base_t.onNodeCleanup(self)
end

