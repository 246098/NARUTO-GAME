-- 热登录引导（2026-11-27）
-- ---------------------------------------------------------------------------
-- 流程：登录成功后
--   1. GET  <区服地址>/hot/key   → 服务器给一段**只对本次会话有效**的 Lua 片段
--   2. 把片段写到可写目录（getWritablePath，不在 APK 里）→ loadfile 执行
--   3. 立刻删除该文件（退出游戏时磁盘上什么都不剩）
--   4. 用片段里的 secret/nonce 算校验码 → POST /hot/check
--   5. 服务端校验通过后把 session 标成 verified，业务接口才放行
-- 对应的服务端实现见 server/hot_login.py。
--
-- 注意：任何一步失败都只是**重试 + 提示**，绝不能抛错打断启动流程，
-- 所以全程用 pcall 包住；服务端门禁关着时这段脚本照样跑，只是不影响结果。
-- ---------------------------------------------------------------------------
require "RLRequest"

local RETRY_MAX = 6          -- 网络步骤最多重试次数
local RETRY_GAP = 1.0        -- 重试间隔（秒）
local WAIT_LOGIN_GAP = 1.0   -- 未登录时的轮询间隔
local KEY_FILE = "hotlogin_key.lua"
local VER_FILE = "hotver.txt"  -- 热更包里带的版本号（发版自动 +1）

--: 安装包标识（2026-11-30 用户要求「只能用最新包进游戏」）。
--: 随 /hot/check 上报；服务端 `expect_pack` 一开，旧包不带这个参数直接被拒。
--: **每次重打包把这里改一下**（日期-序号），上一版就进不来了。
local PACK_ID = "20261130-1314"

local g_tries = 0
local g_done = false
local g_tip_shown = false
local g_build = nil          -- 缓存的 hotver.txt 内容

local function HLTip(msg)
    if g_tip_shown then return end
    g_tip_shown = true
    cclog("[hotlogin] tip: " .. tostring(msg))
    pcall(function() GetMainMenu():ShowTextTip(msg, -1) end)
end

-- 延迟执行（一次性）
local function after(delay, fn)
    local scheduler = CCDirector:sharedDirector():getScheduler()
    local entry
    entry = scheduler:scheduleScriptFunc(function()
        pcall(function() scheduler:unscheduleScriptEntry(entry) end)
        fn()
    end, delay, false)
end

local function keyPath()
    local ok, p = pcall(function()
        return CCFileUtils:sharedFileUtils():getWritablePath() .. KEY_FILE
    end)
    if ok and p and #p > 0 then return p end
    return KEY_FILE
end

-- 热更版本号：读可写目录下的 hotver.txt（由热更包自带，发版时自动 +1）。
-- 2026-11-28 真机（Android 16 / realme）实测：根目录这份**读不到**（上报 Build 为空），
-- 但 ccbResources/ 下的资源能正常加载。所以同一个版本号在热更包里放三份，
-- 客户端按顺序找，哪份先读到用哪份。
local VER_FILES = {
    VER_FILE,                       -- hotver.txt（根目录）
    "script/hotver.txt",
    "ccbResources/hotver.txt",
    "hotupdate/hotver.txt",
}

local function hotBuild()
    if g_build ~= nil then return g_build end
    g_build = ""
    local base = ""
    pcall(function()
        base = CCFileUtils:sharedFileUtils():getWritablePath() or ""
    end)
    for i = 1, #VER_FILES do
        if #g_build > 0 then break end
        local rel = VER_FILES[i]
        pcall(function()
            local fh = io.open(base .. rel, "r")
            if not fh then return end
            local s = fh:read("*l") or ""
            fh:close()
            s = string.gsub(s, "%s+", "")
            if #s > 0 then
                g_build = s
                cclog("[hotlogin] build from " .. rel .. " = " .. s)
            end
        end)
    end
    if #g_build == 0 then
        cclog("[hotlogin] build file not found in " .. tostring(#VER_FILES) .. " locations")
    end
    cclog("[hotlogin] build=" .. tostring(g_build))
    return g_build
end

local function writeFile(path, data)
    local fh = io.open(path, "wb")
    if not fh then return false end
    local ok = pcall(function() fh:write(data) end)
    pcall(function() fh:close() end)
    return ok
end

-- 删除关键文件：先 os.remove，失败再截断重试（个别 ROM 上 remove 会失败）
local function deleteFile(path)
    local ok = pcall(function() os.remove(path) end)
    if ok then return end
    pcall(function()
        local fh = io.open(path, "w")
        if fh then fh:close() end
        os.remove(path)
    end)
end

local HotLoginRun

local function retryOrTip(why)
    g_tries = g_tries + 1
    cclog(string.format("[hotlogin] 第 %d 次失败：%s", g_tries, tostring(why)))
    if g_tries < RETRY_MAX then
        after(RETRY_GAP, HotLoginRun)
    else
        -- 走到这里基本就两种：热更没下完（hotver.txt 缺失/旧），或网络一直断。
        -- 提示要能指导玩家动手：重启游戏会自动补热更。
        HLTip("客户端不是最新版本，请重启游戏自动更新")
    end
end

local function postCheck(code, version)
    local uid = CNetUser:instance():GetUserID()
    local url = GetUrlNormalHeader(uid, 0, "hot/check")
    url = AddData(url, "Code", code)
    -- 热更版本号：服务端要「记住」的正是它 —— 和当前热更 build 不一致就拒绝
    url = AddData(url, "Build", hotBuild())
    -- 安装包标识：服务端 expect_pack 一开，旧包（不带这个参数）直接被拒
    url = AddData(url, "Pack", PACK_ID)
    cclog("[hotlogin] check " .. tostring(code) .. " build=" .. tostring(hotBuild())
          .. " pack=" .. tostring(PACK_ID))
    CCHttpRequest:open(url, kHttpPost, "query=param1&other=params"):sendWithHandler(
        function(res, hnd)
            local ok, retcode, msg = pcall(function()
                local resData = res:getResponseData()
                local xfile = xml.parse(resData)
                local item = xfile and xfile:find("RENLONG")
                if item == nil then return nil, "回包格式不对" end
                return item.code, item.message
            end)
            if ok and retcode == "0" then
                g_done = true
                cclog("[hotlogin] verified")
                return
            end
            retryOrTip(ok and (msg or retcode) or "check 异常")
        end)
end

local function useKeySource(src)
    local path = keyPath()
    if not writeFile(path, src) then
        return retryOrTip("写 " .. path .. " 失败")
    end
    local loader
    pcall(function() loader = loadfile(path) end)   -- 个别构建里 loadfile 被裁掉
    if not loader then loader = loadstring(src) end
    if not loader then
        deleteFile(path)
        return retryOrTip("加载片段失败")
    end
    local ok, fn = pcall(loader)
    deleteFile(path)                      -- 关键：执行完立刻删掉
    if not ok or type(fn) ~= "function" then
        return retryOrTip("片段执行失败")
    end
    local uid = CNetUser:instance():GetUserID()
    local ver = GetGameVersion()
    local okc, code = pcall(fn, uid, ver)
    if not okc or not code or #tostring(code) == 0 then
        return retryOrTip("算码失败")
    end
    postCheck(tostring(code), ver)
end

local function getKey()
    local uid = CNetUser:instance():GetUserID()
    local url = GetUrlNormalHeader(uid, 0, "hot/key")
    CCHttpRequest:open(url, kHttpGet, "query=param1&other=params"):sendWithHandler(
        function(res, hnd)
            local ok, src = pcall(function()
                return res:getResponseData()
            end)
            if not ok or not src or #src < 20 then
                return retryOrTip("key 回包为空")
            end
            useKeySource(src)
        end)
end

HotLoginRun = function()
    if g_done then return end
    local uid = 0
    pcall(function() uid = tonumber(CNetUser:instance():GetUserID()) or 0 end)
    local sess = ""
    pcall(function() sess = tostring(CNetUser:instance():GetSessionID() or "") end)
    if uid <= 0 or #sess == 0 then
        -- 还没登录（或正停在登录界面）：等，不计入重试次数
        after(WAIT_LOGIN_GAP, HotLoginRun)
        return
    end
    getKey()
end

gHotLoginStart = function()
    if g_done then return end
    after(0.2, HotLoginRun)
end

gHotLoginStart()
