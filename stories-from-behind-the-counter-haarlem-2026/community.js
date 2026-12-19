// Community links shown under the letter, in every language.
// To add a link (WhatsApp Business, an Instagram post, a workshop or event page),
// add one entry with its real, verified URL and a label for each language.
// Entries without a URL are never shown. The order here is the order on the page.
window.TIRRENIA_COMMUNITY_LINKS = [
  {
    id: 'instagram',
    url: 'https://www.instagram.com/tirrenia_deli_bar/',
    label: { en: 'Instagram', it: 'Instagram', nl: 'Instagram' },
    detail: '@tirrenia_deli_bar',
  },
  {
    id: 'email',
    url: 'mailto:g.ronca@tirrenia.eu',
    label: { en: 'Email', it: 'Email', nl: 'E-mail' },
    detail: 'g.ronca@tirrenia.eu',
  },
  // { id: 'whatsapp', url: 'https://wa.me/<business number>', label: { en: 'WhatsApp', it: 'WhatsApp', nl: 'WhatsApp' }, detail: 'Tirrenia' },
  // { id: 'workshop', url: 'https://www.tirrenia.eu/...', label: { en: 'Next workshop', it: 'Prossimo workshop', nl: 'Volgende workshop' }, detail: '...' },
];

(function renderCommunityLinks() {
  var list = document.getElementById('community-links');
  if (!list) return;
  var lang = (document.documentElement.lang || 'en').slice(0, 2);
  var links = window.TIRRENIA_COMMUNITY_LINKS.filter(function (link) {
    return typeof link.url === 'string' && /^(https:\/\/|mailto:)/.test(link.url);
  });
  if (!links.length) return;
  list.textContent = '';
  links.forEach(function (link) {
    var item = document.createElement('li');
    var anchor = document.createElement('a');
    anchor.href = link.url;
    anchor.className = 'community-link community-link--' + link.id;
    if (link.url.indexOf('https://') === 0) anchor.rel = 'noopener';
    var label = document.createElement('span');
    label.className = 'community-label';
    label.textContent = (link.label && (link.label[lang] || link.label.en)) || link.id;
    var detail = document.createElement('span');
    detail.className = 'community-detail';
    detail.textContent = link.detail || '';
    anchor.append(label, detail);
    item.append(anchor);
    list.append(item);
  });
})();
