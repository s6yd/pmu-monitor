#!/usr/bin/env bash
# يشغّل كل الاختبارات على ملفات المستودع ويطبع ملخصاً.
#   bash tests/run-all.sh
# يحتاج Node 18+، وPlaywright للاختبارات اللي تفتح متصفحاً:
#   npm i --no-save playwright@1.56.0
#
# النسخة محددة عمداً: البيئة فيها Chromium مثبّت مسبقاً في /opt/pw-browsers
# (نسخة ١٤١ · بناء 1194)، و cdn.playwright.dev محجوب فما نقدر نحمّل متصفحاً
# جديداً. النسخة 1.56.0 تطابق البناء الموجود فتشتغل بلا تحميل. أي نسخة ثانية
# تطلب بناءً مختلفاً وتنهار بـ "Executable doesn't exist at …".
# لو تغيّر المتصفح في البيئة، طريقة إيجاد النسخة المطابقة في CLAUDE.md §٥.
set -u
cd "$(dirname "$0")/.."
S=server.js; F=pmu-schedule.html; A=admin.html
failed=()

echo "— فحص الصياغة —"
node tests/check-js.js "$S" "$F" "$A" || failed+=("check-js")

run() {
  local name=$1; shift
  local out last
  out=$(timeout 300 node "tests/$name.js" "$@" 2>&1)
  last=$(printf '%s\n' "$out" | tail -1)
  printf '  %-22s %s\n' "$name" "$last"
  if ! printf '%s' "$last" | grep -q ' 0 فشلت'; then
    failed+=("$name")
    printf '%s\n' "$out" | grep -E '✗|انهار|Error' | head -15 | sed 's/^/      /'
  fi
}

echo "— السيرفر —"
for t in test-notif-repeat test-notif-approval test-cycle-recovery test-gender-split \
         test-term-guard test-season-end test-state-isolation test-feedback; do run "$t" "$S"; done

echo "— الصفحة —"
for t in test-plan-regress test-guest-theme test-build-reload test-term-ui \
         test-pushover-gate test-watch-gate test-slot-sync test-pay-page test-search-age test-motion test-search-cards test-plan-look test-sched-look test-doc-look test-contrast test-text-look test-empty-look test-tap-look test-today-term test-finals-share test-banner-page; do run "$t" "$F"; done

echo "— اللوحة —"
run test-admin-season "$A"
run test-admin-ai     "$A"
run test-admin-pay    "$A"
run test-admin-monitor "$A"

echo "— عبر الملفات —"
run test-calendar       "$S" "$F"
run test-sub-cleanup    "$S" "$F" "$A"
run test-sub-core       "$S" "$A"
run test-free-tier      "$S" "$F"
run test-referral       "$S" "$F"
run test-review-credit  "$S" "$F" "$A"
run test-import         "$S" "$F"
run test-import-grades  "$S" "$F"
run test-ai-rate        "$S" "$F" "$A"
run test-finals-watch   "$S"
run test-tuition-dates  "$S" "$F"
run test-cal-scroll     "$S" "$F"
run test-pushover-addon "$S" "$F" "$A"
run test-static-pages   "$S"
run test-legal          .
run test-plans          "$S" "$F"
run test-plan-logic     "$S" "$F"
run test-chen-plan      "$S" "$F"
run test-misy-plan      "$S" "$F"
run test-sched-builder  "$S"
run test-ai-tools       "$S"
run test-ai-chat        "$S"
run test-ai-dates       "$S"
run test-ai-nextterm    "$S"
run test-ai-day         "$S"
run test-ai-outside     "$S"
run test-guide-new      "$S"
run test-ai-caps        "$S"
run test-reminders      "$S"
run test-pay            "$S"
run test-edfapay-hook   "$S"
run test-paid-usage     "$S"
run test-po-license     "$S"
run test-pushover-link  "$S"
run test-pushover-selftest "$S"
run test-pmu-guard      "$S"
run test-hang-guard     "$S"
run test-alert-delivery "$S"
run test-alert-db       "$S"
run test-fresh-watch    "$S"
run test-course-gender  "$S"
run test-siren-once     "$S"
run test-pmu-signals   "$S"
run test-pmu-speed     "$S"
run test-pmu-fallbacks "$S"
run test-snap-search   "$S"
run test-cycle-resume "$S"
run test-pause-nag    "$S"
run test-banner-backup "$S"
run test-banner-search "$S"
run test-site-notice  "$S"
run test-notice-page  "$F" "$A"
run test-mon-live     "$S" "$F"
run test-tg-ai          "$S" "$F"
run test-tg-ask         "$S"
run test-tg-rate        "$S"
run test-tg-hook        "$S"
run test-utf8-chunks    "$S"
run test-prep-sync      "$F"
run test-prep-entry     "$F"
run test-phase-out      "$F"
run test-meen-offer     "$F"
run test-early-reg      "$S" "$F"
run test-term-next      "$S" "$F" "$A"
run test-sync-terms     "$S" "$A"
run test-plan-report    "$F" "$A"
run test-plan-upload    "$S" "$F"
run test-ai-file        "$S" "$F"
run test-electives     "$S" "$F"
run test-tg-file       "$S" "$F"
run test-plan-publish  "$S" "$F" "$A"
run test-print-ios     "$F"
run test-req-guard     "$S"
run test-followup-fast "$S"
run test-course-claim-fast "$S"
run test-ai-page        "$F"

echo
if [ ${#failed[@]} -eq 0 ]; then
  echo "✅ كل الاختبارات نجحت"
else
  echo "❌ فشل: ${failed[*]}"
  exit 1
fi
