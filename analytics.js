(() => {
  const measurementId = 'G-JPR7C1KF1D';
  const preferenceKey = 'sean-cervenka-portfolio-analytics';
  const disableKey = `ga-disable-${measurementId}`;
  let preference = null;

  try {
    preference = localStorage.getItem(preferenceKey);
  } catch {
    // The visitor can still choose a preference for this page.
  }

  const settings = document.createElement('div');
  settings.className = 'analytics-settings page-shell';
  settings.innerHTML = '<button type="button" aria-controls="analytics-privacy" aria-expanded="false">Privacy &amp; analytics</button>';

  const panel = document.createElement('aside');
  panel.className = 'analytics-privacy';
  panel.id = 'analytics-privacy';
  panel.setAttribute('aria-labelledby', 'analytics-privacy-heading');
  panel.innerHTML = `
    <h2 id="analytics-privacy-heading">Analytics privacy</h2>
    <p>This portfolio uses Google Analytics to measure visits and link clicks. With your permission, cookies and browser and device information help Google produce reports for Sean Cervenka.</p>
    <p><a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener">How Google uses this data</a>. You can change your choice anytime in Privacy &amp; analytics.</p>
    <div class="analytics-actions">
      <button type="button" class="button" data-analytics-choice="granted">Allow analytics</button>
      <button type="button" class="button button-secondary" data-analytics-choice="denied">Decline</button>
    </div>
  `;
  const main = document.querySelector('main');
  document.body.insertBefore(panel, main);
  document.body.append(settings);

  const settingsButton = settings.querySelector('button');
  const allowButton = panel.querySelector('[data-analytics-choice="granted"]');
  let openedFromSettings = false;

  function showPanel(visible) {
    panel.hidden = !visible;
    settingsButton.setAttribute('aria-expanded', String(visible));
  }

  function enableAnalytics() {
    window[disableKey] = false;
    if (window.gtag) {
      window.gtag('consent', 'update', { analytics_storage: 'granted' });
      return;
    }

    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', {
      analytics_storage: 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });
    window.gtag('consent', 'update', { analytics_storage: 'granted' });
    window.gtag('set', {
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });
    window.gtag('js', new Date());
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = `https://www.googletagmanager.com/gtm.js?id=${measurementId}`;
    document.head.append(tag);
  }

  function applyPreference(choice) {
    preference = choice;
    if (choice === 'granted') {
      enableAnalytics();
    } else {
      window[disableKey] = true;
      if (window.gtag) {
        window.gtag('consent', 'update', { analytics_storage: 'denied' });
      }
    }
  }

  settingsButton.addEventListener('click', () => {
    openedFromSettings = panel.hidden;
    showPanel(panel.hidden);
    if (!panel.hidden) allowButton.focus();
  });

  panel.querySelectorAll('[data-analytics-choice]').forEach((button) => {
    button.addEventListener('click', () => {
      const choice = button.dataset.analyticsChoice;
      try {
        localStorage.setItem(preferenceKey, choice);
      } catch {
        // Honor the choice for this page if storage is unavailable.
      }
      applyPreference(choice);
      showPanel(false);
      const focusTarget = openedFromSettings ? settingsButton : main;
      focusTarget.focus({ preventScroll: true });
      openedFromSettings = false;
    });
  });

  window.addEventListener('storage', (event) => {
    if (event.key === preferenceKey) {
      applyPreference(event.newValue);
      showPanel(preference !== 'granted' && preference !== 'denied');
    }
  });

  function trackLink(event) {
    if (preference !== 'granted' || (event.type === 'auxclick' && event.button !== 1)) return;
    const link = event.target.closest('a[href]');
    if (!link || panel.contains(link)) return;

    const isEmail = link.protocol === 'mailto:';
    const label = isEmail ? 'Email' : link.textContent.trim().replace(/\s+/g, ' ');
    const project = link.closest('.project')?.querySelector('h2')?.textContent.trim();
    const portfolioLink = project ? `${label} | ${project}` : label;

    window.gtag('event', 'portfolio_link_click', {
      send_to: measurementId,
      link_text: label,
      link_url: isEmail ? 'mailto:' : link.href,
      portfolio_link: portfolioLink.slice(0, 100)
    });
  }

  document.addEventListener('click', trackLink);
  document.addEventListener('auxclick', trackLink);
  applyPreference(preference);
  showPanel(preference !== 'granted' && preference !== 'denied');
})();
