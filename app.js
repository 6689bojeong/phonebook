// ── Supabase 설정 ──────────────────────────────────────────
// Supabase 대시보드 → Project Settings → API 에서 복사하세요
const SUPABASE_URL = 'https://bphnotgzkqyedzqgxuuh.supabase.co'
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJwaG5vdGd6a3F5ZWR6cWd4dXVoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzkyMDk3MDMsImV4cCI6MjA5NDc4NTcwM30.sPpRAz0U69xC8onj-q8yxIc-bMZtiJ7wO5iwwDA15eQ'
// ───────────────────────────────────────────────────────────

const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

// ── 목록 렌더링 ─────────────────────────────────────────────
async function renderContacts() {
  const tbody = document.getElementById('contacts-body')
  tbody.innerHTML = '<tr><td colspan="4" class="loading">불러오는 중...</td></tr>'

  let data, error
  try {
    ;({ data, error } = await sb
      .from('contacts')
      .select('*')
      .order('created_at', { ascending: false }))
  } catch (e) {
    tbody.innerHTML = `<tr><td colspan="4" class="error">연결 오류: ${escapeHtml(e.message)}</td></tr>`
    console.error('[phonebook] renderContacts exception:', e)
    return
  }

  if (error) {
    tbody.innerHTML = `<tr><td colspan="4" class="error">오류: ${escapeHtml(error.message)}</td></tr>`
    console.error('[phonebook] supabase error:', error)
    return
  }

  if (data.length === 0) {
    tbody.innerHTML = '<tr><td colspan="4" class="empty">저장된 연락처가 없습니다.</td></tr>'
    return
  }

  tbody.innerHTML = data.map(c => `
    <tr data-id="${c.id}">
      <td>
        <span class="cell-view">${escapeHtml(c.name)}</span>
        <input class="cell-edit" type="text" value="${escapeHtml(c.name)}" style="display:none">
      </td>
      <td>
        <span class="cell-view">${escapeHtml(c.phone)}</span>
        <input class="cell-edit" type="tel" value="${escapeHtml(c.phone)}" style="display:none">
      </td>
      <td>
        <span class="cell-view">${escapeHtml(c.memo)}</span>
        <input class="cell-edit" type="text" value="${escapeHtml(c.memo)}" style="display:none">
      </td>
      <td class="actions">
        <button class="btn-edit  btn-view-mode" onclick="startEdit(this)">수정</button>
        <button class="btn-delete btn-view-mode" onclick="deleteContact('${c.id}', this)">삭제</button>
        <button class="btn-save  btn-edit-mode" onclick="saveEdit('${c.id}', this)" style="display:none">저장</button>
        <button class="btn-cancel btn-edit-mode" onclick="cancelEdit(this)" style="display:none">취소</button>
      </td>
    </tr>
  `).join('')
}

// ── 수정 모드 전환 ──────────────────────────────────────────
function startEdit(btn) {
  const row = btn.closest('tr')
  row.querySelectorAll('.cell-view').forEach(el => (el.style.display = 'none'))
  row.querySelectorAll('.cell-edit').forEach(el => (el.style.display = ''))
  row.querySelectorAll('.btn-view-mode').forEach(el => (el.style.display = 'none'))
  row.querySelectorAll('.btn-edit-mode').forEach(el => (el.style.display = ''))
}

// ── 수정 취소 ───────────────────────────────────────────────
function cancelEdit(btn) {
  const row = btn.closest('tr')
  const spans = row.querySelectorAll('.cell-view')
  const inputs = row.querySelectorAll('.cell-edit')
  inputs.forEach((input, i) => {
    input.value = spans[i].textContent
    input.style.display = 'none'
  })
  spans.forEach(el => (el.style.display = ''))
  row.querySelectorAll('.btn-view-mode').forEach(el => (el.style.display = ''))
  row.querySelectorAll('.btn-edit-mode').forEach(el => (el.style.display = 'none'))
}

// ── 수정 저장 ───────────────────────────────────────────────
async function saveEdit(id, btn) {
  const row = btn.closest('tr')
  const inputs = row.querySelectorAll('.cell-edit')
  const name = inputs[0].value.trim()
  const phone = inputs[1].value.trim()
  const memo = inputs[2].value.trim()

  if (!name || !phone) {
    alert('이름과 전화번호는 필수입니다.')
    return
  }

  btn.disabled = true
  btn.textContent = '저장 중...'

  const { error } = await sb
    .from('contacts')
    .update({ name, phone, memo: memo || null })
    .eq('id', id)

  if (error) {
    alert('수정 실패: ' + error.message)
    btn.disabled = false
    btn.textContent = '저장'
    return
  }

  await renderContacts()
}

// ── 삭제 ────────────────────────────────────────────────────
async function deleteContact(id, btn) {
  if (!confirm('이 연락처를 삭제하시겠습니까?')) return

  btn.disabled = true

  const { error } = await sb
    .from('contacts')
    .delete()
    .eq('id', id)

  if (error) {
    alert('삭제 실패: ' + error.message)
    btn.disabled = false
    return
  }

  await renderContacts()
}

// ── 추가 ────────────────────────────────────────────────────
document.getElementById('add-form').addEventListener('submit', async (e) => {
  e.preventDefault()

  const name = document.getElementById('input-name').value.trim()
  const phone = document.getElementById('input-phone').value.trim()
  const memo = document.getElementById('input-memo').value.trim()

  if (!name || !phone) {
    alert('이름과 전화번호는 필수입니다.')
    return
  }

  const submitBtn = e.target.querySelector('button[type="submit"]')
  submitBtn.disabled = true
  submitBtn.textContent = '추가 중...'

  const { error } = await sb
    .from('contacts')
    .insert({ name, phone, memo: memo || null })

  submitBtn.disabled = false
  submitBtn.textContent = '추가'

  if (error) {
    alert('추가 실패: ' + error.message)
    return
  }

  e.target.reset()
  await renderContacts()
})

// ── 초기 로드 ────────────────────────────────────────────────
renderContacts()
