
[1,760 lines collapsed]

        entries.sort(function (a, b) { return parseFloat(b.version) - parseFloat(a.version); });
        return entries;
    }
    window.tsmSeParseVersionsHtml = tsmSeParseVersionsPage;
    async function tsmSeFetchVersionHistory(itemId) {
        if (!itemId) return [];
        var listGuid = await tsmSeListGuid();
        var url = SP_URL + '/_layouts/15/Versions.aspx?list=' + encodeURIComponent(listGuid) + '&ID=' + itemId;
        var guidParam = listGuid;
        if (guidParam && String(guidParam).charAt(0) !== '{') guidParam = '{' + guidParam + '}';
        var url = SP_URL + '/_layouts/15/Versions.aspx?list=' + encodeURIComponent(guidParam) + '&ID=' + itemId;
        var res = await fetch(url, { credentials: 'include' });
        if (!res.ok) throw new Error('Version history page returned ' + res.status);
        return tsmSeParseVersionsPage(await res.text());

[43 lines collapsed]

        }
    }
    window.tsmSeShowAccountHistory = async function (accountCode) {
        var row = (window.TSM_SE_DATA || []).find(function (r) { return r.code === accountCode; });
        var itemId = await tsmSeItemId(accountCode, row);
    window.tsmSeShowAccountHistory = async function (accountCode, spItemId) {
        var code = String(accountCode || '').trim();
        var row = (window.TSM_SE_DATA || []).find(function (r) { return String(r.code).trim() === code; });
        var itemId = spItemId || (row && row._spId) || null;
        if (!itemId) itemId = await tsmSeItemId(code, row);
        if (!itemId) {
            alert('Could not find this account in TSM_SE_Accounts.');
            return;
        }
        var notes = (row && row.notes) || '';
        if (!notes) notes = await tsmSeLoadTransferNotes(itemId);
        if (notes && row) row.notes = notes;
        var heading = String(accountCode || '') + (row && row.customer ? ' · ' + row.customer : '');
        var heading = code + (row && row.customer ? ' · ' + row.customer : '');
        if (typeof window.smShowItemHistoryForList === 'function') {
            await window.smShowItemHistoryForList(TSM_LIST, itemId, heading, notes);
            try {
                await window.smShowItemHistoryForList(TSM_LIST, itemId, heading, notes);
            } catch (e) {
                alert('Could not load version history: ' + (e && e.message ? e.message : e));
            }
            return;
        }
        alert(notes || 'Transfer history is on this account, but the history view is not loaded.');

[71 lines collapsed]

                        html += '<button type="button" class="export-btn" style="padding:3px 7px;font-size:10px;width:100%;background:linear-gradient(135deg,#f97316,#ea580c);color:#fff;" onclick="tsmSeOpenTransfer(\'' + esc(a.code) + '\')">Transfer' + dir + '</button>';
                    }
                }
                html += '<button type="button" class="reset-btn" style="padding:3px 7px;font-size:10px;width:100%;" onclick="tsmSeShowAccountHistory(\'' + esc(a.code) + '\')">History</button>';
                html += '<button type="button" class="reset-btn" style="padding:3px 7px;font-size:10px;width:100%;" onclick="tsmSeShowAccountHistory(\'' + esc(a.code) + '\',' + (a._spId ? String(a._spId) : 'null') + ')">History</button>';
                html += '</div>';
                return html;
            },

[349 lines collapsed]
