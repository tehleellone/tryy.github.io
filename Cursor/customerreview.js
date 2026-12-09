
[400 lines collapsed]

function csMonthLabel(index) {
    return ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][index] || '';
}
function csCleanHistPart(value) {
    return String(value || '').replace(/[|\]]/g, ' ').replace(/\s+/g, ' ').trim();
}
function csUnpackReviewMeta(notes) {
    var raw = String(notes || '');
    var m = /\[\[CSMETA started=([^\s]*) completed=([^\s]*)\]\]/.exec(raw);
    var history = [];
    var histRe = /\[\[CSHIST ([^\]]+)\]\]/g;
    var hm;
    while ((hm = histRe.exec(raw))) {
        var bits = hm[1].split('|');
        history.push({ at: bits[0] || '', status: bits[1] || '', detail: bits[2] || '', by: bits[3] || '' });
    }
    return {
        notes: raw.replace(/\n?\[\[CSMETA[^\]]*\]\]/g, '').trim(),
        notes: raw.replace(/\n?\[\[CSMETA[^\]]*\]\]/g, '').replace(/\n?\[\[CSHIST[^\]]*\]\]/g, '').trim(),
        started: m && m[1] ? m[1] : '',
        completed: m && m[2] ? m[2] : ''
        completed: m && m[2] ? m[2] : '',
        history: history
    };
}
function csPackReviewMeta(notes, started, completed) {
    var clean = csUnpackReviewMeta(notes).notes;
    if (!started && !completed) return clean;
    return (clean ? clean + '\n' : '') + '[[CSMETA started=' + (started || '') + ' completed=' + (completed || '') + ']]';
function csPackReviewMeta(notes, started, completed, history) {
    var parsed = csUnpackReviewMeta(notes);
    var hist = history || parsed.history || [];
    var out = parsed.notes;
    hist.forEach(function (h) {
        out += (out ? '\n' : '') + '[[CSHIST ' + [h.at || '', csCleanHistPart(h.status), csCleanHistPart(h.detail), csCleanHistPart(h.by)].join('|') + ']]';
    });
    if (started || completed) out += (out ? '\n' : '') + '[[CSMETA started=' + (started || '') + ' completed=' + (completed || '') + ']]';
    return out;
}
function csFormatStamp(value) {
    if (!value) return '';

[121 lines collapsed]

        agreedDate:   item.Agreed_Date      ? new Date(item.Agreed_Date).toISOString().split('T')[0]      : null,
        startedOn:    startedRaw || '',
        completedOn:  completedRaw || '',
        history:      meta.history || [],
        reviewNotes:  meta.notes,
        actionItems:  item.Action_Items     || '',
        // Attempt 1

[1,685 lines collapsed]

        { field:'status',           headerName:'Status',            width:165,
          cellRenderer: p=>`<span class="cs-status-badge ${statusMap[p.value]||'cs-badge-pending'}">${statusIcon(p.value)} ${p.value}</span>` },
        { field:'dueDate',          headerName:'Due date',          width:110 },
        { field:'startedOn',        headerName:'Started',            width:150 },
        { field:'completedOn',      headerName:'Completed on',       width:150 },
        { field:'startedOn',        headerName:'Review started',     width:160 },
        { field:'completedOn',      headerName:'Review completed',   width:170 },
        { field:'attempt1Date',     headerName:'Att.1 date',        width:115, cellRenderer: p=>p.value&&p.value!=='-'?`📅 ${p.value}`:dash(p.value) },
        { field:'eventRef1',        headerName:'Att.1 ref',         width:120, cellRenderer: p=>dash(p.value) },
        { field:'reachable1',       headerName:'Reachable 1',       width:110, cellRenderer: p=>reachBadge(p.value) },

[271 lines collapsed]

    // Status badge color helper
    const statusColor = s => ({'Completed':'#10b981','Customer Declined':'#D85A30','Unreachable':'#dc2626','No Show':'#b45309','Failed':'#dc2626','In Progress':'#f59e0b'})[s] || 'var(--t3)';
    const historyRows = (review.history || []).map(function (h) {
        return '<div style="display:grid;grid-template-columns:150px 130px 1fr 140px;gap:8px;padding:7px 0;border-top:1px solid var(--border);font-size:12px;">' +
            '<span style="color:var(--t3);">' + (csFormatStamp(h.at) || '—') + '</span>' +
            '<span style="font-weight:700;color:var(--t1);">' + (h.status || '—') + '</span>' +
            '<span style="color:var(--t2);">' + (h.detail || '—') + '</span>' +
            '<span style="color:var(--t3);">' + (h.by || '—') + '</span></div>';
    }).join('');
    const clockHtml = '<div style="margin-bottom:18px;padding:14px 16px;border:1px solid var(--border);border-radius:12px;background:var(--bg-secondary);">' +
        '<div style="font-size:12px;font-weight:800;color:var(--t1);margin-bottom:10px;">Review clock</div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px;">' +
        '<div><div style="font-size:10px;font-weight:700;color:var(--t3);text-transform:uppercase;">Review started</div><div style="font-size:14px;font-weight:800;color:var(--t1);margin-top:3px;">' + (csFormatStamp(review.startedOn) || 'Not started') + '</div><div style="font-size:11px;color:var(--t3);">First save that includes an attempt</div></div>' +
        '<div><div style="font-size:10px;font-weight:700;color:var(--t3);text-transform:uppercase;">Review completed</div><div style="font-size:14px;font-weight:800;color:var(--t1);margin-top:3px;">' + (csFormatStamp(review.completedOn) || 'Not completed') + '</div><div style="font-size:11px;color:var(--t3);">First save into a finished status</div></div></div>' +
        '<div style="font-size:10px;font-weight:700;color:var(--t3);text-transform:uppercase;margin-bottom:4px;">Save history</div>' +
        (historyRows || '<div style="font-size:12px;color:var(--t3);">No saves recorded yet. The next save writes the first line.</div>') +
        '</div>';
    modal.innerHTML = `
    <div style="background:var(--bg-card);border-radius:16px;padding:28px;max-width:760px;margin:40px auto;box-shadow:var(--ch);border:1px solid var(--border);">

[7 lines collapsed]

            <button type="button" onclick="document.getElementById('csModal').style.display='none'"
                style="background:none;border:none;font-size:26px;cursor:pointer;color:var(--t3);line-height:1;padding:0 4px;">×</button>
        </div>
        ${clockHtml}
       

[418 lines collapsed]

            Eligibility_Reason:   eligibilityReason,
            Review_Status:        'Not Applicable'
        };
        await csApplyReviewClock(body, reviewId, 'Not Applicable', false);
        await csApplyReviewClock(body, reviewId, 'Not Applicable', false, 'Marked not applicable');
        const res = await fetch(CS_SP_URL + `/_api/web/lists/getbytitle('${CS_REVIEWS_LIST}')/items(${reviewId})`, {
            method: 'POST',
            headers: { 'Accept':'application/json;odata=verbose','Content-Type':'application/json;odata=verbose','X-RequestDigest':digest,'X-HTTP-Method':'MERGE','If-Match':'*' },

[123 lines collapsed]

            Customer_Eligibility:   eligibility || 'Yes',
            Eligibility_Reason:     eligibilityReason
        };
        await csApplyReviewClock(body, reviewId, newStatus, !!(a1Date || a2Date || a3Date));
        var saveDetail = [];
        if (a1Date) saveDetail.push('Attempt 1');
        if (a2Date) saveDetail.push('Attempt 2');
        if (a3Date) saveDetail.push('Attempt 3');
        saveDetail.push(newStatus);
        await csApplyReviewClock(body, reviewId, newStatus, !!(a1Date || a2Date || a3Date), saveDetail.join(', '));
        const res = await fetch(CS_SP_URL + `/_api/web/lists/getbytitle('${CS_REVIEWS_LIST}')/items(${reviewId})`, {
            method: 'POST',

[94 lines collapsed]

    var n = String(team || '').toLowerCase().replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();
    return n === 'call centre' || n === 'call center';
}
async function csApplyReviewClock(body, reviewId, newStatus, hasAttempt) {
async function csApplyReviewClock(body, reviewId, newStatus, hasAttempt, detail) {
    var review = CS_REVIEWS.find(function (r) { return String(r.id) === String(reviewId); }) || {};
    var nowIso = new Date().toISOString();
    var started = review.startedOn || '';

[1 line collapsed]

    if (hasAttempt && !started) started = nowIso;
    if (CS_FINISHED_STATUSES.indexOf(newStatus) >= 0 && !completed) completed = nowIso;
    var baseNotes = body.Review_Notes != null ? body.Review_Notes : (review.reviewNotes || '');
    body.Review_Notes = csPackReviewMeta(baseNotes, started, completed);
