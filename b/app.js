'use strict';

// A local, ephemeral prototype: no requests, persistence, tokens or real pairing.
(() => {
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];
  const state = { step: 1, name: 'נובה', tone: 'warm', channel: 'whatsapp', expired: false, prompt: null };
  const toneLabels = { warm: 'חם וחברותי', direct: 'קצר ולעניין', curious: 'סקרן ויצירתי' };
  const channelLabels = { whatsapp: 'WhatsApp', telegram: 'Telegram' };
  const questions = {
    default: 'יש לי יום עמוס. מאיפה מתחילים?',
    day: 'נעשה סדר ביום שלי?',
    idea: 'נחשוב על רעיון ביחד?'
  };

  function announce(message) {
    $('#live-status').textContent = message;
  }

  function replyText() {
    if (state.prompt === 'idea') {
      return {
        warm: 'בשמחה! נחשוב על זה ביחד. איזה רעיון מתגלגל לך בראש, אפילו אם הוא עוד לא לגמרי ברור?',
        direct: 'נתחיל במטרה: מה הרעיון צריך לפתור, ולמי?',
        curious: 'בואו נפתח כמה כיוונים. אם לא היו מגבלות בכלל, מה היית רוצה ליצור?'
      }[state.tone];
    }
    if (state.prompt === 'day') {
      return {
        warm: 'בטח. לא צריך להספיק הכול בבת אחת. מה שלושת הדברים שמעסיקים אותך היום?',
        direct: 'מה שלוש המשימות להיום? נדרג לפי דחיפות וחשיבות.',
        curious: 'נדמיין שכבר סוף היום והיה יום מוצלח. מה הדבר הכי חשוב שהצלחת לקדם?'
      }[state.tone];
    }
    return {
      warm: `היי, אני ${state.name}. בואו ניקח רגע לנשום. מה הדבר האחד שהכי חשוב לך להספיק היום?`,
      direct: `אני ${state.name}. נתחיל מהעיקר: מה הכי דחוף היום, וכמה זמן יש לך?`,
      curious: `נעים להכיר, אני ${state.name}. אם נוכל לפנות לך שעה אחת היום — למה הכי היית רוצה להקדיש אותה?`
    }[state.tone];
  }

  function renderPreview() {
    // User-provided sample names always enter the DOM as text, never as HTML.
    $('#preview-name').textContent = state.name;
    $('#speaker-name').textContent = state.name;
    $('#preview-tone').textContent = toneLabels[state.tone];
    $('#preview-channel').textContent = state.step === 1 ? 'עוד רגע בוחרים' : channelLabels[state.channel];
    $('#preview-state').textContent = ['אופי בהתהוות', 'בוחרים מקום לשיחה', 'קישור מדומה בלבד', 'מוכנים בהדגמה בלבד'][state.step - 1];
    $('#preview-question').textContent = questions[state.prompt || 'default'];
    $('#preview-reply').textContent = replyText();
    $('#ready-name').textContent = state.name;
    $('#summary-name').textContent = state.name;
    $('#summary-tone').textContent = toneLabels[state.tone];
    $('#summary-channel').textContent = channelLabels[state.channel];
  }

  function updatePairing() {
    const isWhatsApp = state.channel === 'whatsapp';
    $('#whatsapp-link').hidden = !isWhatsApp;
    $('#telegram-link').hidden = isWhatsApp;
    $('#pairing-art').classList.toggle('expired', state.expired);
    $('#pair-status').classList.toggle('expired', state.expired);
    $('#pair-status').textContent = state.expired ? 'פג תוקף — מצב לדוגמה' : 'תצוגת קישור מדומה';
    $('#expire-code').hidden = state.expired;
    $('#refresh-code').hidden = !state.expired;
    $('#simulate-connect').disabled = isWhatsApp && state.expired;
  }

  function setStep(step) {
    state.step = step;
    state.prompt = null;
    $$('[data-prompt]').forEach((button) => button.setAttribute('aria-pressed', 'false'));
    $$('.step-view').forEach((view) => { view.hidden = Number(view.dataset.step) !== step; });
    $$('.steps li').forEach((item, index) => {
      if (index === step - 1) item.setAttribute('aria-current', 'step');
      else item.removeAttribute('aria-current');
      item.classList.toggle('completed', index < step - 1);
    });
    if (step === 3) {
      state.expired = false;
      updatePairing();
    }
    renderPreview();
    const heading = $(`#step-heading-${step}`);
    heading.focus({ preventScroll: true });
    // Keep the active heading below the persistent demo disclosure.
    if (heading.getBoundingClientRect().top < 75 || window.matchMedia('(max-width: 650px)').matches) {
      heading.scrollIntoView({ block: 'start', behavior: 'auto' });
    }
    announce(`שלב ${step} מתוך 4. ${heading.textContent} זו הדגמה בלבד.`);
  }

  $('#assistant-name').addEventListener('input', (event) => {
    event.target.setCustomValidity('');
    state.name = event.target.value.trim() || 'נובה';
    renderPreview();
  });

  $$('input[name="tone"]').forEach((input) => {
    input.addEventListener('change', () => {
      state.tone = input.value;
      renderPreview();
      announce(`סגנון השיחה עודכן: ${toneLabels[state.tone]}. תצוגת השיחה השתנתה.`);
    });
  });

  $('#identity-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const input = $('#assistant-name');
    if (!input.value.trim()) {
      input.setCustomValidity('נבחר שם לדוגמה, למשל נובה.');
      input.reportValidity();
      return;
    }
    state.name = input.value.trim();
    setStep(2);
  });

  $$('input[name="channel"]').forEach((input) => {
    input.addEventListener('change', () => {
      state.channel = input.value;
      renderPreview();
      announce(`הערוץ לדוגמה: ${channelLabels[state.channel]}. אין חיבור אמיתי.`);
    });
  });

  $('#channel-form').addEventListener('submit', (event) => {
    event.preventDefault();
    setStep(3);
  });

  $$('input[name="device"]').forEach((input) => {
    input.addEventListener('change', () => {
      const samePhone = input.value === 'phone';
      $('#device-heading').textContent = samePhone ? 'באותו טלפון? צריך מסך נוסף.' : 'טלפון ביד, מסך מולך.';
      $('#device-instructions').textContent = samePhone
        ? 'אי אפשר לסרוק קוד שמוצג על אותו טלפון באמצעות המצלמה שלו. במסלול סריקה אמיתי צריך להציג את הקוד במחשב או במכשיר נוסף. אין כאן קישור חלופי פעיל — אפשר להמשיך בהדמיה או לחזור ולבחור Telegram.'
        : 'בחיבור אמיתי, מציגים קוד במסך נוסף וסורקים מתוך WhatsApp בטלפון: הגדרות ← מכשירים מקושרים ← קישור מכשיר. האיור כאן לא ניתן לסריקה.';
      announce($('#device-heading').textContent);
    });
  });

  $('#expire-code').addEventListener('click', () => {
    state.expired = true;
    updatePairing();
    $('#refresh-code').focus();
    announce('הדמיית פקיעת תוקף. כדי להמשיך בהדגמה יש ללחוץ על רענון ההדגמה. שום קוד אמיתי לא פג.');
  });

  $('#refresh-code').addEventListener('click', () => {
    state.expired = false;
    updatePairing();
    $('#simulate-connect').focus();
    announce('תצוגת הקישור המדומה רועננה. אפשר להדמות חיבור. לא נוצר קוד אמיתי.');
  });

  $('#simulate-connect').addEventListener('click', () => {
    if (state.channel === 'whatsapp' && state.expired) return;
    setStep(4);
  });

  $$('[data-back]').forEach((button) => {
    button.addEventListener('click', () => setStep(Number(button.dataset.back)));
  });

  $('#restart').addEventListener('click', () => setStep(1));

  function setPreviewOpen(open) {
    $('.preview-column').classList.toggle('is-open', open);
    $('#preview-toggle').setAttribute('aria-expanded', String(open));
    // TextContent also keeps this control free of dynamic HTML insertion.
    $('#preview-toggle').textContent = open ? 'הסתרת תצוגת השיחה −' : 'הצגת תצוגת השיחה ＋';
  }

  $('#preview-toggle').addEventListener('click', () => {
    setPreviewOpen($('#preview-toggle').getAttribute('aria-expanded') !== 'true');
  });

  $$('[data-prompt]').forEach((button) => {
    button.setAttribute('aria-pressed', 'false');
    button.addEventListener('click', () => {
      state.prompt = button.dataset.prompt;
      $$('[data-prompt]').forEach((other) => other.setAttribute('aria-pressed', String(other === button)));
      renderPreview();
      setPreviewOpen(true);
      announce(`תגובה כתובה מראש של ${state.name}: ${replyText()}`);
      if (window.matchMedia('(max-width: 650px)').matches) {
        $('#assistant-preview').scrollIntoView({ block: 'start', behavior: 'auto' });
      }
    });
  });

  renderPreview();
  updatePairing();
})();
