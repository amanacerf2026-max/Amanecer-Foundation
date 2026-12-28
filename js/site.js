/*
  Fill these in as the foundation confirms them.
  Anything left as '' stays hidden on the website.
*/
const DETAILS = {
  email: '',            // info@example.org
  phone: '',            // +91 98300 00000
  whatsapp: '',         // +91 98300 00000
  address: 'P-546, Top Floor, Block N, Tollygunge Circular Road, New Alipore, Kolkata, West Bengal 700053',
  hours: '',            // Monday to Friday, 10 am to 5 pm

  cin: '',              // Corporate Identification Number from the MCA certificate
  darpan: '',           // NGO Darpan unique ID
  registration12A: '',
  registration80G: '',

  facebook: '',         // full link, https://...
  instagram: '',
  linkedin: '',
  youtube: ''
};

{
  const digits = s => s.replace(/\D/g, '');
  const webLink = s => (/^https?:\/\//i.test(s) ? s : '');

  // Adds "label: value" to a <dl>, with the value as a link when href is given.
  const addRow = (list, label, value, href) => {
    if (!value) return;
    const row = document.createElement('div');
    const dt = document.createElement('dt');
    const dd = document.createElement('dd');
    dt.textContent = label;
    if (href) {
      const a = document.createElement('a');
      a.href = href;
      a.textContent = value;
      dd.append(a);
    } else {
      dd.textContent = value;
    }
    row.append(dt, dd);
    list.append(row);
    list.hidden = false;
  };

  const d = DETAILS;
  const contact = document.getElementById('contact-list');
  addRow(contact, 'Email', d.email, 'mailto:' + d.email);
  addRow(contact, 'Phone', d.phone, 'tel:+' + digits(d.phone));
  addRow(contact, 'WhatsApp', d.whatsapp, 'https://wa.me/' + digits(d.whatsapp));
  addRow(contact, 'Address', d.address);
  addRow(contact, 'Hours', d.hours);
  for (const name of ['Facebook', 'Instagram', 'LinkedIn', 'YouTube']) {
    const link = webLink(d[name.toLowerCase()]);
    addRow(contact, name, link && 'Amanecer Foundation', link);
  }
  document.getElementById('contact-pending').hidden = Boolean(d.email || d.phone || d.whatsapp);

  const reg = document.getElementById('registration-list');
  addRow(reg, 'CIN', d.cin);
  addRow(reg, 'NGO Darpan ID', d.darpan);
  addRow(reg, '12A registration', d.registration12A);
  addRow(reg, '80G registration', d.registration80G);

  document.getElementById('year').textContent = new Date().getFullYear();

  const menu = document.getElementById('menu');
  const button = document.getElementById('menu-button');
  const setMenu = open => {
    menu.classList.toggle('open', open);
    button.setAttribute('aria-expanded', open);
  };
  button.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); button.focus(); }
  });
}
