/* ==========================================================================
   validation.js — Reusable, framework-free form validation
   ========================================================================== */

const Validate = {
  required(value){
    return value !== null && value !== undefined && String(value).trim().length > 0;
  },
  email(value){
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value).trim());
  },
  phone(value){
    return /^[+]?[\d\s()-]{7,16}$/.test(String(value).trim());
  },
  minLength(value, len){
    return String(value).trim().length >= len;
  },
  password(value){
    // at least 6 chars — kept simple for a frontend-only demo auth flow
    return String(value).length >= 6;
  },
  match(a, b){
    return a === b;
  },
  futureDate(value){
    if(!value) return false;
    const d = new Date(value);
    const today = new Date();
    today.setHours(0,0,0,0);
    return d >= today;
  },
  dateAfter(checkOut, checkIn){
    if(!checkOut || !checkIn) return false;
    return new Date(checkOut) > new Date(checkIn);
  }
};

/**
 * Attaches live + submit validation to a form.
 * @param {HTMLFormElement} form
 * @param {Object} rules - { fieldName: [{ test: fn(value, form) => bool, message: string }] }
 * @param {Function} onValid - called with FormData-derived object when the form passes validation
 */
function bindFormValidation(form, rules, onValid){
  if(!form) return;

  function validateField(name){
    const field = form.elements[name];
    if(!field) return true;
    const errorEl = form.querySelector(`[data-error-for="${name}"]`);
    const fieldRules = rules[name] || [];
    for(const rule of fieldRules){
      const ok = rule.test(field.value, form);
      if(!ok){
        field.classList.add('invalid');
        if(errorEl) errorEl.textContent = rule.message;
        return false;
      }
    }
    field.classList.remove('invalid');
    if(errorEl) errorEl.textContent = '';
    return true;
  }

  Object.keys(rules).forEach(name => {
    const field = form.elements[name];
    if(!field) return;
    field.addEventListener('blur', () => validateField(name));
    field.addEventListener('input', () => {
      if(field.classList.contains('invalid')) validateField(name);
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let allValid = true;
    Object.keys(rules).forEach(name => {
      const valid = validateField(name);
      if(!valid) allValid = false;
    });
    if(!allValid){
      Toast?.show('Please fix the highlighted fields.', 'error');
      form.querySelector('.invalid')?.focus();
      return;
    }
    const data = Object.fromEntries(new FormData(form).entries());
    onValid(data, form);
  });
}

window.Validate = Validate;
window.bindFormValidation = bindFormValidation;
