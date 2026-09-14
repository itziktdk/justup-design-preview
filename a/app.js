'use strict';

(() => {
  // This prototype has no account, network submission, storage, or provisioning.
  // All transitions and prepared responses are local and synchronous.
  const $ = (id) => document.getElementById(id);
  const state = { step: 1, name: 'נועם', tone: 'warm', channel: 'whatsapp', device: 'desktop', expired: false, refreshes: 0, prompt: 'day' };
  const tones = { warm: 'חם וחברי', direct: 'קצר ולעניין', calm: 'רגוע ומסודר' };
  const channels = { whatsapp: 'WhatsApp', telegram: 'Telegram' };
  const titles = { 1: 'איך נקרא לעוזר שלך?', 2: 'איפה הכי נוח לך לדבר?', 3: 'חיבור קטן. רק לדוגמה.', 4: 'יש לך עם מי להתחיל.' };
  const messages = {
    day: 'בואו נעשה סדר ביום שלי',
    write: 'אפשר עזרה בניסוח הודעה?',
    idea: 'יש לי רעיון, נחשוב עליו יחד?'
  };
  const replies = {
    warm: {
      day: 'בשמחה! בואו נעשה קצת מקום בראש. מה הכי חשוב לך להספיק היום?',
      write: 'בטח, נמצא יחד את המילים הנכונות. למי ההודעה, ומה חשוב לך להגיד?',
      idea: 'איזה כיף, אני איתך. ספרו לי את הרעיון, גם אם הוא עדיין קצת מבולגן.'
    },
    direct: {
      day: 'נתחיל מהעיקר: מהן שלוש המשימות שלך להיום, ומה הכי דחוף?',
      write: 'למי כותבים, מה המטרה ואיזה טון מתאים? נבנה ניסוח קצר.',
      idea: 'מה הרעיון, למי הוא מיועד ומה הוא פותר? נתחיל שם.'
    },
    calm: {
      day: 'ניקח את היום צעד־צעד. קודם נרשום מה צריך לקרות, ואז נבחר במה להתחיל.',
      write: 'נבנה את ההודעה בשלושה צעדים: למי כותבים, מה רוצים לומר ואיך מסיימים.',
      idea: 'אפשר להתחיל לאט. נתאר את הרעיון במשפט אחד, ואז נחשוב על הצעד הראשון.'
    }
  };
  const landingReplies = {
    warm: 'בואו נעשה קצת מקום בראש. מה הדבר האחד שהכי חשוב לך לסיים היום?',
    direct: 'נתחיל מהעיקר. מהן שלוש המשימות שלך להיום, ומה מתוכן הכי דחוף?',
    calm: 'לא צריך לעשות הכול יחד. נכתוב את המשימות, ואז נבחר צעד ראשון קטן.'
  };

  function announce(message) {
    $('live-status').textContent = message;
  }

  function renderPreview() {
    const name = state.name.trim() || 'העוזר שלך';
    // User-controlled names are deliberately never interpolated as HTML.
    $('preview-name').textContent = name;
    $('preview-sender').textContent = name;
    $('preview-meta').textContent = `${tones[state.tone]} · ${channels[state.channel]}`;
    $('preview-user').textContent = messages[state.prompt];
    $('preview-reply').textContent = replies[state.tone][state.prompt];
    $('summary-name').textContent = name;
    $('summary-tone').textContent = tones[state.tone];
    $('summary-channel').textContent = channels[state.channel];
  }

  function renderPairing() {
    const whatsapp = state.channel === 'whatsapp';
    $('whatsapp-link').hidden = !whatsapp;
    $('telegram-link').hidden = whatsapp;
    $('device-instructions').textContent = state.device === 'desktop'
      ? 'בחיבור אמיתי מציגים את קוד הקישור במחשב או במסך נוסף. בטלפון פותחים WhatsApp ← מכשירים מקושרים ← קישור מכשיר, וסורקים את הקוד שמופיע במסך האחר.'
      : 'אי אפשר לסרוק עם מצלמת הטלפון קוד שמוצג באותו מסך. בחיבור אמיתי פותחים את מסך הקישור במחשב או במסך נוסף, ואז סורקים מהטלפון דרך WhatsApp ← מכשירים מקושרים ← קישור מכשיר. כאן אין קוד אמיתי לסריקה.';
    $('pairing-demo').classList.toggle('expired', state.expired);
    $('expired-stamp').hidden = !state.expired;
    $('expire-pairing').hidden = state.expired;
    $('refresh-pairing').hidden = !state.expired;
    $('pairing-label').textContent = state.expired ? 'כך נראה מצב של קוד שפג תוקפו' : 'איור קישור — לא קוד QR';
    $('pairing-status').textContent = state.expired
      ? 'בהדגמה, מרעננים את האיור לפני שממשיכים.'
      : state.refreshes > 0
        ? `ההדגמה רועננה (${state.refreshes}). עדיין איור בלבד, לא ניתן לסריקה.`
        : 'להמחשה בלבד. האיור אינו ניתן לסריקה.';
    $('simulate-connect').disabled = whatsapp && state.expired;
  }

  function showStep(step, moveFocus = true) {
    state.step = step;
    $('landing-view').hidden = true;
    $('wizard-view').hidden = false;
    for (let number = 1; number <= 4; number += 1) {
      $(`step-${number}`).hidden = step !== number;
    }
    document.querySelectorAll('[data-step-indicator]').forEach((indicator) => {
      const number = Number(indicator.dataset.stepIndicator);
      if (number === step) indicator.setAttribute('aria-current', 'step');
      else indicator.removeAttribute('aria-current');
      indicator.classList.toggle('completed', number < step);
    });
    $('step-label').textContent = `שלב 0${step} מתוך 04`;
    $('wizard-title').textContent = titles[step];
    renderPairing();
    renderPreview();
    document.querySelectorAll('[data-prompt]').forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.prompt === state.prompt));
    });
    if (moveFocus) {
      $('wizard-title').focus({ preventScroll: true });
      $('wizard-view').scrollIntoView({ behavior: 'instant', block: 'start' });
    }
    announce(`שלב ${step} מתוך 4. ${titles[step]} הדגמה בלבד.`);
  }

  function setTone(tone) {
    state.tone = tone;
    document.querySelectorAll('[data-landing-tone]').forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.landingTone === tone));
    });
    document.querySelectorAll('input[name="tone"]').forEach((input) => {
      input.checked = input.value === tone;
    });
    $('landing-reply').textContent = landingReplies[tone];
    renderPreview();
  }

  function restart() {
    Object.assign(state, { step: 1, name: 'נועם', tone: 'warm', channel: 'whatsapp', device: 'desktop', expired: false, refreshes: 0, prompt: 'day' });
    $('personality-form').reset();
    $('channel-form').reset();
    document.querySelector('input[name="device"][value="desktop"]').checked = true;
    $('assistant-name').value = state.name;
    $('assistant-name').removeAttribute('aria-invalid');
    $('name-error').hidden = true;
    setTone('warm');
    showStep(1);
  }

  document.querySelectorAll('[data-start]').forEach((button) => {
    button.addEventListener('click', () => showStep(1));
  });
  document.querySelectorAll('[data-back]').forEach((button) => {
    button.addEventListener('click', () => showStep(Number(button.dataset.back)));
  });
  document.querySelectorAll('[data-landing-tone]').forEach((button) => {
    button.addEventListener('click', () => {
      setTone(button.dataset.landingTone);
      announce(`סגנון ${tones[state.tone]}. נועם: ${landingReplies[state.tone]}`);
    });
  });
  $('return-home').addEventListener('click', () => {
    $('wizard-view').hidden = true;
    $('landing-view').hidden = false;
    const heading = $('hero-title');
    heading.setAttribute('tabindex', '-1');
    heading.focus({ preventScroll: true });
    $('main').scrollIntoView({ behavior: 'instant', block: 'start' });
    announce('חזרה לעמוד ההיכרות. הבחירות נשמרות רק כל עוד העמוד פתוח.');
  });
  $('assistant-name').addEventListener('input', (event) => {
    state.name = event.target.value;
    $('name-error').hidden = true;
    event.target.removeAttribute('aria-invalid');
    renderPreview();
  });
  $('assistant-name').addEventListener('invalid', () => {
    $('assistant-name').setAttribute('aria-invalid', 'true');
    $('name-error').hidden = false;
  });
  document.querySelectorAll('input[name="tone"]').forEach((input) => {
    input.addEventListener('change', () => {
      setTone(input.value);
      announce(`סגנון השיחה עודכן: ${tones[state.tone]}. ${replies[state.tone][state.prompt]}`);
    });
  });
  $('personality-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const name = $('assistant-name').value.trim();
    if (!name) {
      $('name-error').hidden = false;
      $('assistant-name').setAttribute('aria-invalid', 'true');
      $('assistant-name').focus();
      announce($('name-error').textContent);
      return;
    }
    state.name = name;
    $('assistant-name').value = name;
    showStep(2);
  });
  document.querySelectorAll('input[name="channel"]').forEach((input) => {
    input.addEventListener('change', () => {
      state.channel = input.value;
      state.expired = false;
      renderPairing();
      renderPreview();
      announce(`נבחר ${channels[state.channel]} להדגמה. אין חיבור אמיתי.`);
    });
  });
  $('channel-form').addEventListener('submit', (event) => {
    event.preventDefault();
    showStep(3);
  });
  document.querySelectorAll('input[name="device"]').forEach((input) => {
    input.addEventListener('change', () => {
      state.device = input.value;
      renderPairing();
      announce($('device-instructions').textContent);
    });
  });
  $('expire-pairing').addEventListener('click', () => {
    state.expired = true;
    renderPairing();
    $('refresh-pairing').focus();
    announce('מצב הדגמה: הקוד פג תוקף. יש לרענן את ההדגמה כדי להמשיך. אין קוד אמיתי.');
  });
  $('refresh-pairing').addEventListener('click', () => {
    state.expired = false;
    state.refreshes += 1;
    renderPairing();
    $('expire-pairing').focus();
    announce('ההדגמה רועננה. האיור אינו ניתן לסריקה. אפשר להמשיך לדימוי חיבור מוצלח.');
  });
  $('simulate-connect').addEventListener('click', () => {
    if (state.channel === 'whatsapp' && state.expired) return;
    showStep(4);
    announce('הדמיית החיבור הושלמה. לא חובר חשבון ולא הוקם שירות. אפשר לבחור הודעה מוכנה להדגמה.');
  });
  document.querySelectorAll('[data-prompt]').forEach((button) => {
    button.addEventListener('click', () => {
      state.prompt = button.dataset.prompt;
      document.querySelectorAll('[data-prompt]').forEach((option) => {
        option.setAttribute('aria-pressed', String(option === button));
      });
      renderPreview();
      announce(`תשובה מוכנה לדוגמה מאת ${state.name}: ${replies[state.tone][state.prompt]}`);
    });
  });
  $('restart').addEventListener('click', restart);
  renderPreview();
})();
