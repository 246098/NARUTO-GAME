module("ui_ninjaTestIntegralAwardListLayer", package.seeall)
baseClass(layer_base_t, ui_ninjaTestIntegralAwardListLayer)

require("ui_layer/ui_ninjaTestIntegralAwardListCell")
require("activityUiKit")

local categories = { {1, "忍者"}, {2, "武器"}, {4, "忍术"} }

function init(self, score, datas, preLayer)
    local size = GetMainMenu():GetSubContentNode():getContentSize()
    layer_base_t.init(self, true, { name = "sub_ui/NinjaTestIntegralAwardListView.ccbi", size = size })
    self.preLayer = preLayer
    self.integral_num = score or 0
    self.products = datas or {}
    self.category = 1
    local proxy = self.proxy_
    if not proxy then return end
    self.node_content = getNodeFromCCB(proxy, "node_content")
    self.cell_size = getNodeFromCCB(proxy, "node_cell_content"):getContentSize()
    self.text_integral_num = getLabelBMFontFromCCB(proxy, "text_integral_num")
    getLabelTTFFromCCB(proxy, "text_award_title"):setString(localizable.ui_ninjaTest_award_title)
    initHeader(proxy)
    self:updateScore(self.integral_num)
    self:showCategory(1)

    self.node_:setTouchEnabled(true)
    self.node_:registerScriptTouchHandler(function(event, x, y)
        local point = self.node_content:convertToNodeSpace(ccp(x, y))
        local size = self.node_content:getContentSize()
        local inTabs = point.x >= 0 and point.x < size.width and
            point.y >= size.height - 60 and point.y <= size.height
        local index = inTabs and math.floor(point.x / size.width * #categories) + 1
        if event == "began" then
            self.pressedTab = index
            local rect = self.node_:boundingBox()
            rect.origin = ccp(0, 0)
            return index ~= false or rect:containsPoint(self.node_:convertToNodeSpace(ccp(x, y)))
        elseif event == "ended" and index and self.pressedTab == index and not self.pending then
            self:showCategory(categories[index][1])
        end
    end, false, kCCMenuHandlerPriority - 2, true)
    local back = getButtonFromCCB(proxy, "btn_back")
    back:setTouchEnabled(true)
    back:setTouchPriority(kCCMenuHandlerPriority - 3)
    proxy:handleButtonEvent(back, function()
        if not self.pending then self.node_:removeFromParentAndCleanup(true) end
    end, CCControlEventTouchUpInside)
end

function updateScore(self, score)
    self.integral_num = score
    self.text_integral_num:setString(tostring(score))
    self.preLayer:updata_score(score)
end

function showCategory(self, category)
    self.category = category
    self.datas = {}
    for _, item in ipairs(self.products) do
        if item.card_type == category then table.insert(self.datas, item) end
    end
    if self.tabs then self.tabs:removeFromParentAndCleanup(true) end
    self.tabs = CCNode:create()
    self.node_content:addChild(self.tabs, 2)
    local size = self.node_content:getContentSize()
    for i, spec in ipairs(categories) do
        local kind = spec[1]
        activityUiKit.button(self.tabs, kind == category and 'gold' or 'gray',
            spec[2], size.width * (i - 0.5) / 3, size.height - 29)
    end
    if self._tableView then
        self._tableView:reloadData()
        self._tableView:setContentOffset(self._tableView:minContainerOffset())
        return
    end
    self._tableViewHandler = LuaEventHandler:create(function(event, table, index, cell)
        if event == "cellSize" then return self.cell_size end
        if event == "numberOfCells" then return #self.datas end
        if event == "cellAtIndex" then
            cell = cell or CCTableViewCell:create()
            cell:removeAllChildrenWithCleanup(true)
            local view = createObj(ui_ninjaTestIntegralAwardListCell, self.datas[index + 1], self.cell_size, self)
            cell:addChild(view.node_)
            return cell
        end
        if event == "cellTouchBegan" or event == "cellTouchEnded" then return true end
    end)
    self._tableView = LuaTableView:createWithHandler(self._tableViewHandler, CCSizeMake(size.width, size.height - 60))
    self._tableView:setDirection(kCCScrollViewDirectionVertical)
    self._tableView:setVerticalFillOrder(kCCTableViewFillTopDown)
    self._tableView:setTouchPriority(kCCMenuHandlerPriority - 3)
    self.node_content:addChild(self._tableView)
end

function confirmExchange(self, item)
    if self.pending then return end
    local dlg = createObj(NewDialogView)
    dlg:setContentText(string.format("消耗 %d 挑战积分兑换「%s」？", item.score, item.reward_name))
    dlg:setConfirmHandler(function() self:exchange(item) end)
    local model = GetMainMenu():GetModelLayer()
    local size = model:getContentSize()
    dlg.node_:setAnchorPoint(ccp(0.5, 0.5))
    dlg.node_:setPosition(ccp(size.width / 2, size.height / 2))
    model:addChild(dlg.node_)
end

function request(self, cmd, item, done)
    self.pending = true
    local uid = CPlayerDataMgr:instance():GetPlayerInfoData().m_uid
    local path = AddData(GetUrlNormalHeader(uid, cmd, "rl_x_exam"), "ExamShop", 1)
    if item then
        path = AddData(path, "reward_id", item.reward_id)
        path = AddData(path, "expected_price", item.score)
    end
    GetMainMenu():ShowLoadingDlg()
    CCHttpRequest:open(path, kHttpPost, "query=param1&other=params"):sendWithHandler(function(res)
        GetMainMenu():CloseLoadding()
        self.pending = false
        if not self.proxy_ then return end
        local body = res:getResponseData()
        local parsed = body and xml.parse(body)
        local root = parsed and parsed:find("RENLONG")
        if root then done(root) end
    end)
end

function exchange(self, item)
    if self.pending then return end
    self:request(3, item, function(root)
        if root.code == "0" then
            self:updateScore(tonumber(root:find("score")[1]))
            ShowAward(root:find("award"))
        elseif root.code == "400521" then
            activityUiKit.tip(root.message or "价格已更新，请重新兑换")
            self:request(1, nil, function(panel)
                if panel.code ~= "0" then return end
                self.products = self.preLayer:readExamShop(panel)
                self.preLayer.exchage_list = self.products
                self:updateScore(tonumber(panel:find("score")[1]) or 0)
                self:showCategory(self.category)
            end)
        else
            activityUiKit.tip(root.message or "兑换失败")
        end
    end)
end

function onNodeCleanup(self)
    if self.proxy_ then
        self.proxy_:release()
        self.proxy_ = nil
    end
    layer_base_t.onNodeCleanup(self)
end
