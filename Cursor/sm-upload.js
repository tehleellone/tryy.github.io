// ============================================================
// SM-UPLOAD.JS — Service Manager Request bulk upload
// Excel → preview → full-list backup → MERGE / POST
// ============================================================
(function () {
    'use strict';
    var SP_URL = 'http://sharedspaces:8086/sites/SM';
    var SP_LIST = 'Service Manager Request';
    var LIST_ITEM_TYPE = 'SP.Data.Service_x0020_Manager_x0020_RequestListItem';
    var ADMIN_EMAILS = ['ubaid.mir@du.ae', 'tehleel.lone@du.ae'];
    var PERSON_EXPAND = 'Line_x0020_Manager,Service_x0020_Manager,Secondary_x0020_Service_x0020_Ma,Account_x0020_Manager,Account_x0020_Director';
    var READ_ONLY_ON_MERGE = {
        ID: true, Id: true, GUID: true, Created: true, Modified: true,
        AuthorId: true, EditorId: true, FileSystemObjectType: true,
        OData__ColorTag: true, Attachments: true, ContentTypeId: true
    };
    var PERSON_FIELDS = {
        Line_x0020_Manager: 'Line_x0020_ManagerId',
        Service_x0020_Manager: 'Service_x0020_ManagerId',
        Secondary_x0020_Service_x0020_Ma: 'Secondary_x0020_Service_x0020_MaId',
        Account_x0020_Manager: 'Account_x0020_ManagerId',
        Account_x0020_Director: 'Account_x0020_DirectorId'
    };
    var SM_MONTH_FIELDS = (function () {
        var months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        var fields = ['Oct_x002d_25', 'Nov_x002d_25', 'Dec_x002d_25'];
        ['26', '27'].forEach(function (yy) {
            months.forEach(function (m) { fields.push(m + '_x002d_' + yy); });
        });
        return fields;
    })();
    var SP_TO_INTERNAL = {
        Title: 'code',
        Parent_x0020_Code: 'parent',
        Customer_x0020_Name: 'customer',
        Team: 'team',
        Request_x0020_Status: 'requestStatus',
        Request_x0020_Type: 'requestType',
        Segment: 'segment'
    };
    SM_MONTH_FIELDS.forEach(function (f) {
        var key = f.replace(/_x002d_/g, '').toLowerCase();
        SP_TO_INTERNAL[f] = key;
    });
    var COL_MAP = {
        code: ['title', 'account code', 'accountcode', 'customerlvl1', 'customer level 1', 'customer lvl 1'],
        parent: ['parentcode', 'parent code', 'parent_x0020_code'],
        customer: ['customername', 'customer name', 'customer_x0020_name', 'customer'],
        yearMonth: ['yearmonth', 'year month', 'yyyymm'],
        revenue: ['billedrevenue', 'billed revenue', 'revenue'],
        am: ['accountmanager', 'account manager', 'account_x0020_manager'],
        ad: ['accountdirector', 'account director', 'account_x0020_director'],
        sm: ['servicemanager', 'service manager', 'service_x0020_manager'],
        lm: ['linemanager', 'line manager', 'line_x0020_manager'],
        team: ['team'],
        segment: ['segment']
    };
    ['25', '26', '27'].forEach(function (yr) {
        ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'].forEach(function (mn) {
            var key = mn + yr;
            var cap = mn.charAt(0).toUpperCase() + mn.slice(1);
            COL_MAP[key] = [
                mn + '_' + yr, mn + '-' + yr, cap + '_' + yr, cap + '-' + yr,
                cap + '_x002d_' + yr, mn + '_x002d_' + yr
            ];
        });
    });
    function normaliseHeader(h) {
        return (h || '').toString().trim().toLowerCase().replace(/[_\-\s]+/g, '').replace(/x002d/g, '');
    }
    function smUploadCanonicalCode(code) {
        var s = String(code == null ? '' : code).trim();
        var m = s.match(/^([1-9])\.(\d+)$/);
        if (!m) return s;
        var expected = parseInt(m[1], 10);
        if (m[2].length >= expected) return s;
        return m[1] + '.' + m[2].padEnd(expected, '0');
    }
    function buildHeaderMap(headers) {
        var map = {};
        headers.forEach(function (h, i) {
            var raw = (h || '').toString().trim();
            if (!raw) { map[i] = '__skip__'; return; }
            if (SP_TO_INTERNAL[raw]) {
                map[i] = SP_TO_INTERNAL[raw];
                return;
            }
            var norm = normaliseHeader(raw);
            var matched = false;
            for (var field in COL_MAP) {
                var aliases = COL_MAP[field];
                for (var a = 0; a < aliases.length; a++) {
                    if (normaliseHeader(aliases[a]) === norm) {
                        map[i] = field;
                        matched = true;
                        break;
                    }
                }
                if (matched) break;
            }
            if (!matched) map[i] = '__extra__' + raw;
        });
        return map;
    }
    function findExcelHeaderRow(raw) {
        for (var r = 0; r < Math.min(raw.length, 20); r++) {
            var row = raw[r];
            if (!row || !row.length) continue;
            var headers = row.map(function (h) { return (h || '').toString(); });
            var map = buildHeaderMap(headers);
            var hasCode = false;
            var internalCount = 0;
            for (var k in map) {
                if (map[k] === 'code') hasCode = true;
                if (String(map[k]).indexOf('__extra__') === 0) internalCount++;
            }
            if (hasCode && internalCount >= 8) return { idx: r, mode: 'backup' };
            if (hasCode) return { idx: r, mode: 'upload' };
