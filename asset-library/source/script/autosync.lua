-- autosync.lua —— 背包热同步（2026-11-29）
--
-- 目的：登录后通过 1302 补进本地还没有的忍者卡和商城印记满级卡。
-- 商城购买回包的原生印记建卡路径会崩，满级卡改走正常的领奖入包流程。
-- 登录包 type=5、领奖 type=3 和本地对象类型 5 是三套编号。

local INTERVAL = 30
local FULL_LEVEL_MARK = 93
local MARK_OBJECT_TYPE = 5

local g_started = false
local g_busy = false

local function log(msg)
    pcall(function() cclog("[autosync] " .. tostring(msg)) end)
end

local function uid_of()
    local ok, uid = pcall(function()
        return CPlayerDataMgr:instance():GetPlayerInfoData().m_uid
    end)
    if ok and uid ~= nil then
        return tonumber(uid)
    end
    return nil
end

-- 本地已有卡的所有 guid（类型 0..11 的 12 个对象表都扫一遍，拿不到就跳过）
local function local_guids()
    local set = {}
    local marks = {}
    local total = 0
    local mgr = CPlayerDataMgr:instance()
    for t = 0, 11 do
        local ok2, lst = pcall(function() return mgr:GetObjectList(t) end)
        if ok2 and lst ~= nil and lst ~= 0 then
            local ok3, n = pcall(function() return lst:size() end)
            if ok3 and type(n) == "number" then
                for i = 0, n - 1 do
                    local okey, obj = pcall(function() return lst[i] end)
                    if okey and obj ~= nil then
                        total = total + 1
                        local ok4, g = pcall(function() return obj:GetGUID() end)
                        local guid = ok4 and tonumber(g)
                        if guid then
                            set[guid] = true
                            if t == MARK_OBJECT_TYPE then marks[guid] = true end
                        end
                    end
                end
            end
        end
    end
    return set, total, marks
end

local function has_full_level_mark_config()
    local ok, name = pcall(function()
        local info = DataMgr.GetDataByID("Struct_Markinfo", FULL_LEVEL_MARK)
        return info and info.m_markname
    end)
    return ok and type(name) == "string" and name ~= ""
end

-- 将登录包中的缺失卡转为正常领奖入包的数据。
local function apply_cards(raw)
    local ok, err = pcall(function()
        -- 这里不用 xml.parse：1302 的 <card> 是 <RENLONG> 的直接子节点，
        -- LuaXml 的 find("card") 只会返回**第一张卡**（# 等于它自己的 11 个子节点数），
        -- 直接扫原文更可靠。
        local have, total, have_marks = local_guids()
        local parts, nserver = {}, 0
        local mark_config_available
        for block in string.gmatch(raw, "<card>(.-)</card>") do
            nserver = nserver + 1
            local ty = tonumber(string.match(block, "<type>(%d+)</type>")) or 0
            local id = tonumber(string.match(block, "<id>(%d+)</id>")) or 0
            local seq = tonumber(string.match(block, "<seq>(%d+)</seq>")) or 0
            local reward_type, existing
            if ty == 1 then
                reward_type, existing = 1, have
            elseif ty == 5 and id == FULL_LEVEL_MARK then
                if mark_config_available == nil then
                    mark_config_available = has_full_level_mark_config()
                end
                if mark_config_available then reward_type, existing = 3, have_marks end
            end
            if reward_type and id > 0 and seq > 0 and not existing[seq] then
                existing[seq] = true
                local lv = string.match(block, "<level>([^<]*)</level>") or "1"
                local attri = string.match(block, "<attri>([^<]*)</attri>") or "0"
                local star = string.match(block, "<starlevel>([^<]*)</starlevel>") or "0"
                local nl = string.match(block, "<newlife>([^<]*)</newlife>") or "0"
                local aa = string.match(block, "<attackadd>([^<]*)</attackadd>") or "0"
                local da = string.match(block, "<defenseadd>([^<]*)</defenseadd>") or "0"
                table.insert(parts, string.format(
                    "<card><id>%d</id><type>%d</type><num>1</num><bagIndex>%d</bagIndex>"
                    .. "<level>%s</level><attri>%s</attri><starlevel>%s</starlevel>"
                    .. "<newlife>%s</newlife><attack_pot_val>%s</attack_pot_val>"
                    .. "<defense_pot_val>%s</defense_pot_val></card>",
                    id, reward_type, seq, lv, attri, star, nl, aa, da))
            end
        end
        log(string.format("sync: server=%d local=%d", nserver, total))
        if total == 0 then
            -- 本地背包还是空的：多半登录包还没灌进来，这一轮先不动，避免加重复
            return
        end
        if #parts == 0 then return end

        -- InitAwardData 对 coin/cash/... 不判空，必须全给
        local award_xml = "<award><cardlist>" .. table.concat(parts) .. "</cardlist>"
            .. "<proplist></proplist><chipbag></chipbag>"
            .. "<coin>0</coin><cash>0</cash><exp>0</exp><chip>0</chip>"
            .. "<action>0</action><merit>0</merit><pk_action>0</pk_action><soul>0</soul></award>"
        local node = xml.parse(award_xml):find("award")
        local rd = FightReward:new()
        InitAwardData(rd, node)
        CPlayerDataMgr:instance():AddDataFromReward(rd)
        log("补进 " .. tostring(#parts) .. " 张新卡")
        pcall(function()
            GetMainMenu():ShowTextTip("背包已同步：新到 " .. tostring(#parts) .. " 张卡", -1)
        end)
    end)
    if not ok then log("apply error: " .. tostring(err)) end
end

local function sync_once()
    if g_busy then return end
    local uid = uid_of()
    if uid == nil or uid <= 0 then return end
    local ok, menu = pcall(function() return GetMainMenu() end)
    if not ok or menu == nil then return end   -- 还在登录/开屏，先不同步
    g_busy = true
    local rok, rerr = pcall(function()
        local url = GetUrlNormalHeader(uid, 1302, "rl_r_mainpage")
        CCHttpRequest:openWithUserData(url, kHttpPost, nil, "query=param1&other=params"):sendWithHandler(
            function(res, hnd)
                g_busy = false
                local okr, raw = pcall(function() return res:getResponseData() end)
                if not okr then
                    log("resp error: " .. tostring(raw))
                    return
                end
                if raw ~= nil and #raw > 0 then
                    apply_cards(raw)
                else
                    log("empty response")
                end
            end)
    end)
    if not rok then
        g_busy = false
        log("request error: " .. tostring(rerr))
    end
end

local function start()
    if g_started then return end
    g_started = true
    local scheduler = CCDirector:sharedDirector():getScheduler()
    scheduler:scheduleScriptFunc(function()
        sync_once()
    end, INTERVAL, false)
    log("started, every " .. tostring(INTERVAL) .. "s")
end

start()

return { sync = sync_once }
