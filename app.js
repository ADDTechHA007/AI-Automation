const iconPaths = {
  content: '<path d="M5 3h10l4 4v14H5z"/><path d="M14 3v5h5M8 12h8M8 16h6"/><path d="m20 10 1-2 1 2-1 2z"/>',
  email: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  sales: '<path d="M3 20h18M5 16l5-6 4 3 6-8M16 5h4v4"/><circle cx="5" cy="16" r="1"/>',
  chat: '<path d="M20 11a8 8 0 0 1-8 8H5l2-4A8 8 0 1 1 20 11Z"/><path d="M8 11h.01M12 11h.01M16 11h.01"/>',
  workflow: '<rect x="9" y="3" width="6" height="6" rx="1"/><rect x="3" y="15" width="6" height="6" rx="1"/><rect x="15" y="15" width="6" height="6" rx="1"/><path d="M12 9v3M6 15v-3h12v3"/>',
  knowledge: '<path d="M12 6c-3-3-6-3-9-2v15c3-1 6-1 9 2 3-3 6-3 9-2V4c-3-1-6-1-9 2v15"/>',
  analytics: '<path d="M3 20h18M5 17v-5h3v5M10 17V6h3v11M15 17V9h3v8"/>',
  agent: '<rect x="5" y="7" width="14" height="13" rx="4"/><path d="M12 7V3M9 12h.01M15 12h.01M9 16h6M2 11v5M22 11v5"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5M9 10.5l1.5 1.5 3-3"/>',
  social: '<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="5" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.5 10.5 7-4M8.5 13.5l7 4"/>'
};
const icon = (name) => `<svg viewBox="0 0 24 24" aria-hidden="true">${iconPaths[name]}</svg>`;
const services = [
  { id:'content', category:'Marketing', title:'AI Marketing Content Automation', desc:'Turn approved product information into consistent, on-brand content for every channel.', tools:['GPT','Airtable','n8n'], bullets:['Create a content request workspace for your team.','Generate drafts using approved product information, brand rules and channel requirements.','Route drafts through review, revisions and publishing approval.'], example:'A new product request generates website copy, an email draft and social captions, all saved to the same review record.' },
  { id:'email', category:'Marketing', title:'AI Email Marketing Automation', desc:'Create timely email journeys that keep subscribers and customers engaged.', tools:['Shopify Email','n8n'], bullets:['Set up subscription forms, branded email templates and welcome journeys.','Build follow-up segments, abandoned checkout reminders and post-purchase messages.','Configure unsubscribe handling, delivery monitoring and reporting.'], example:'A new subscriber receives a product guide, then a more relevant product introduction based on the links they open.' },
  { id:'sales', category:'Sales & Service', title:'AI Sales Assistant Automation', desc:'Capture inquiry details, organize quotes and keep every lead moving toward a response.', tools:['Tidio','Airtable','n8n'], bullets:['Collect product specifications, quantities, delivery needs and contact information.','Create or update inquiry records, attach conversations and assign owners.','Prepare reply drafts and reminders for salesperson review.'], example:'A website inquiry is turned into a sales ticket with missing specifications highlighted. The sales team confirms the quote and delivery date.' },
  { id:'chat', category:'Sales & Service', title:'AI Chatbots & SMS Automation', desc:'Answer common customer questions and keep appointments on track around the clock.', tools:['Tidio Lyro','Calendly'], bullets:['Configure a chatbot with your approved business knowledge and public policies.','Escalate complex conversations to your staff with the chat history available.','Set up appointment reminders for opted-in contacts, with reschedule and cancellation links.'], example:'An AI chatbot answers questions about minimum order quantities and file requirements, then passes a custom quote request to a team member.' },
  { id:'workflow', category:'Operations', title:'AI Business Workflow Automation', desc:'Connect your apps and automate repeatable tasks, approvals and internal handoffs.', tools:['n8n','Outlook','Gmail'], bullets:['Map triggers, approvals, data fields, responsibilities and expected outputs.','Connect existing apps to update records, route tasks and send reminders.','Configure error notifications and test the end-to-end process.'], example:'A purchase request is added to a tracking table, sent for approval and updated when the authorized manager responds.' },
  { id:'knowledge', category:'Operations', title:'AI Knowledge Base Solutions', desc:'Give your employees and customers fast access to accurate, approved information.', tools:['Slite','Tidio Lyro','n8n'], bullets:['Organize product specifications, operating procedures and quotation rules.','Define access permissions and content owners for different audiences.','Configure AI-assisted answers with sources and public website FAQs.'], example:'A new salesperson asks what files are needed for packaging samples and receives an answer linked to the approved documentation.' },
  { id:'analytics', category:'Operations', title:'AI Data Analytics & Reporting', desc:'Create clear business dashboards, financial reports and AI-assisted weekly summaries.', tools:['QuickBooks','Airtable','n8n'], bullets:['Configure financial reports and review sample exports against source records.','Build dashboards for invoices, received payments, overdue balances and order progress.','Add order margin reporting and AI summaries when reliable cost and revenue data are available.'], example:'Managers view order status, billed amounts and overdue invoices together, with missing cost details flagged for follow-up.' },
  { id:'agent', category:'Operations', title:'AI Agent Setup & Deployment', desc:'Configure specialized AI assistants to help with recurring marketing and office tasks.', tools:['Sintra','Lindy','n8n'], bullets:['Set up agents with your relevant brand, product and workflow context.','Configure recurring content briefs, email triage, meeting preparation and task summaries.','Define output formats, run schedules and employee review points.'], example:'Each morning, an assistant summarizes new inquiries, highlights missing quote details and prepares follow-up drafts for staff to review.' },
  { id:'search', category:'Marketing', title:'SEO & AI Search Optimization', desc:'Build organic visibility across traditional search engines and AI-generated answers.', tools:['Semrush One','Google Search Console'], bullets:['Review crawl and site issues, keywords and competing pages.','Improve product page titles, useful content, internal links and buyer FAQs.','Track search visibility, brand mentions and citations across a defined set of AI queries.'], example:'A packaging business improves its product pages around relevant buyer questions and tracks how its search and AI visibility changes over time.' },
  { id:'social', category:'Marketing', title:'AI Social Media Automation', desc:'Plan, adapt and schedule social content while turning engagement into opportunities.', tools:['Buffer','Manychat','n8n'], bullets:['Build a content calendar and adapt approved topics across social channels.','Set up draft approvals and scheduled publishing.','Configure keyword-triggered messages for requested catalogs or inquiry links.'], example:'A customer comments with a catalog keyword on Instagram and receives the relevant product link, with the conversation available for staff follow-up.' }
];
const cases = [
  {name:'B2B & Manufacturing',title:'Turn complex inquiries into organized sales opportunities.',description:'For manufacturers and custom product suppliers, customer inquiries often arrive with incomplete details. A connected sales assistant collects the information your team needs and keeps follow-up organized.',result:'A structured inquiry record, a draft response and a clear next action for the responsible salesperson.', steps:[['Receive a new inquiry','Website chat, quote form or email'],['Extract key requirements','AI organizes product, quantity, specifications and timing'],['Create or update a sales record','Assign a salesperson and request missing details'],['Review and follow up','A salesperson confirms price, delivery and response']]},
  {name:'E-commerce & Retail',title:'Guide shoppers from discovery to repeat purchase.',description:'Create an integrated marketing routine for online stores using product information, customer interactions and your existing Shopify tools. Keep new content ready for review and automate relevant customer journeys.',result:'A coordinated content calendar and automatic email flows that support customer engagement throughout the buying journey.',steps:[['Add a new product','Approved product information and audience'],['Generate channel-ready drafts','AI prepares content for email, store and social channels'],['Review and schedule','Team approves brand messaging and sends content'],['Trigger customer journeys','Welcome, abandoned checkout and post-purchase messages']]},
  {name:'Professional Services',title:'Make appointments and client follow-ups easier to manage.',description:'Help a service business respond to common questions, organize incoming requests and simplify appointment scheduling. Staff can focus on client needs and handle exceptions.',result:'A cleaner client intake, timely appointment reminders and a shared view of open follow-ups.',steps:[['Capture customer requests','Website chat or intake form'],['Answer common questions','AI uses approved service information and policies'],['Schedule a consultation','Calendar booking and optional SMS reminder'],['Follow up on next steps','Staff review inquiries and keep the client informed']]},
  {name:'Finance & Administration',title:'Bring reporting and approvals into a single workflow.',description:'Connect your operational records to accounting and internal task workflows. Managers can see open approvals, invoices and payment status with the source information needed for decisions.',result:'Consistent reports, visible overdue items and a reliable trail for approvals and follow-up.',steps:[['Collect a request or new record','Purchase form, invoice or approved data import'],['Route to the right owner','Send an approval or follow-up request'],['Update records automatically','Maintain a status and check for overdue tasks'],['Summarize key changes','Generate a weekly snapshot from verified figures']]}
];
const process = [
  ['Discover & map','We learn your business, identify repeatable tasks and agree on a practical first workflow.'],
  ['Design the solution','We define the trigger, the tools, data fields, permissions, expected output and project scope.'],
  ['Build & test','We configure your platforms and automations using approved data and test common scenarios and exceptions.'],
  ['Launch & support','We walk your team through the workflow, document how it works and agree on ongoing support needs.']
];
const faqs = [
  ['Do I need to replace my existing business software?','We work with your existing systems whenever practical. Depending on the workflow, we can use a platform you already have, native automations or an n8n integration.'],
  ['What kinds of tasks can be automated?','Common starting points include inquiry intake, marketing drafts, email journeys, appointment reminders, approval routing, document lookups and recurring reports. We help you define the steps that fit your business.'],
  ['Will AI send emails or make decisions on its own?','We agree on the appropriate level of automation for each workflow. Staff can review important outputs such as quotes, customer responses, marketing content and financial summaries before action is taken.'],
  ['How is a project priced?','Pricing depends on workflow complexity, integration requirements, software subscriptions and the support needed after launch. We scope the project with you before implementation.'],
  ['Who owns our data and accounts?','We aim to implement the solution in your authorized software accounts and define access, data sources and responsibilities with your team.'],
  ['Can we start small and add more later?','Yes. A good first project is a defined, recurring task with clear inputs and outputs. Once it is tested and adopted, you can choose the next automation opportunity.']
];

let currentFilter = 'All solutions';
let currentCase = 0;
let currentService;
const grid = document.getElementById('service-grid');
const dialog = document.getElementById('service-dialog');
const select = document.getElementById('contact-service');
const toolPills = (tools) => tools.map(tool => `<span>${tool}</span>`).join('');

function renderServices() {
  const categories = ['All solutions', 'Marketing', 'Sales & Service', 'Operations'];
  document.getElementById('filters').innerHTML = categories.map(category => `<button class="filter ${currentFilter === category ? 'active' : ''}" aria-pressed="${currentFilter === category}" data-filter="${category}">${category}</button>`).join('');
  grid.innerHTML = services.filter(service => currentFilter === 'All solutions' || service.category === currentFilter).map(service => `<button class="service-card" data-service="${service.id}"><div class="service-top"><span class="service-icon">${icon(service.id)}</span><span class="service-category">${service.category}</span></div><h3>${service.title}</h3><p>${service.desc}</p><div class="tool-pills">${toolPills(service.tools)}</div><div class="service-bottom"><span>Explore solution</span><b>↗</b></div></button>`).join('');
}

function renderCase() {
  document.getElementById('case-tabs').innerHTML = cases.map((item, index) => `<button id="case-tab-${index}" class="case-tab" role="tab" aria-controls="case-panel" aria-selected="${currentCase === index}" data-case="${index}">${item.name}</button>`).join('');
  const item = cases[currentCase];
  const panel = document.getElementById('case-panel');
  panel.setAttribute('role', 'tabpanel');
  panel.setAttribute('aria-labelledby', `case-tab-${currentCase}`);
  panel.innerHTML = `<div class="case-copy"><div class="kicker">${item.name}</div><h3>${item.title}</h3><p>${item.description}</p><div class="case-result"><strong>What your team gets</strong><p>${item.result}</p></div></div><div class="case-flow">${item.steps.map(([title, desc], i) => `${i ? '<div class="case-flow-line"></div>' : ''}<div class="case-flow-step"><span class="step-number">${i+1}</span><div><strong>${title}</strong><small>${desc}</small></div></div>`).join('')}</div>`;
}

function openService(service) {
  currentService = service;
  document.getElementById('detail-icon').innerHTML = icon(service.id);
  document.getElementById('detail-category').textContent = service.category;
  document.getElementById('detail-title').textContent = service.title;
  document.getElementById('detail-description').textContent = service.desc;
  document.getElementById('detail-bullets').innerHTML = service.bullets.map(bullet => `<li>${bullet}</li>`).join('');
  document.getElementById('detail-tools').innerHTML = toolPills(service.tools);
  document.getElementById('detail-example').textContent = service.example;
  dialog.showModal();
}

document.getElementById('filters').addEventListener('click', event => {
  const filter = event.target.closest('[data-filter]');
  if (!filter) return;
  currentFilter = filter.dataset.filter;
  renderServices();
  document.querySelector('.filter.active').focus();
});
grid.addEventListener('click', event => {
  const card = event.target.closest('[data-service]');
  if (card) openService(services.find(service => service.id === card.dataset.service));
});
document.getElementById('case-tabs').addEventListener('click', event => {
  const tab = event.target.closest('[data-case]');
  if (!tab) return;
  currentCase = Number(tab.dataset.case);
  renderCase();
  document.getElementById(`case-tab-${currentCase}`).focus();
});
document.querySelector('.close-dialog').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
document.getElementById('detail-contact').addEventListener('click', () => {
  select.value = currentService.id;
  dialog.close();
  document.getElementById('contact').scrollIntoView({ behavior:'smooth' });
});
document.getElementById('process-grid').innerHTML = process.map(([title, description], i) => `<article class="process-step"><span>0${i+1}</span><h3>${title}</h3><p>${description}</p></article>`).join('');
document.getElementById('faq-list').innerHTML = faqs.map(([question, answer]) => `<details class="faq-item"><summary>${question}</summary><p>${answer}</p></details>`).join('');
select.innerHTML = '<option value="" disabled selected>Select a solution</option>' + services.map(service => `<option value="${service.id}">${service.title}</option>`).join('') + '<option value="other">Other / Not sure yet</option>';
const menu = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.nav nav');
menu.addEventListener('click', () => { const open = navigation.classList.toggle('open'); menu.setAttribute('aria-expanded', String(open)); });
navigation.addEventListener('click', () => { navigation.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); });

let downloadUrl;
document.getElementById('contact-form').addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const selected = select.options[select.selectedIndex].text;
  const draft = `APP AI Automation & Growth Solutions — Inquiry\n\nName: ${data.get('name')}\nCompany: ${data.get('company')}\nEmail: ${data.get('email')}\nSolution: ${selected}\n\nBusiness needs:\n${data.get('message')}\n`;
  if (downloadUrl) URL.revokeObjectURL(downloadUrl);
  downloadUrl = URL.createObjectURL(new Blob([draft], {type:'text/plain'}));
  const result = document.getElementById('form-result');
  const heading = document.createElement('span');
  heading.textContent = 'Your inquiry draft is ready. ';
  const link = document.createElement('a');
  link.href = downloadUrl;
  link.download = 'APP-AI-inquiry.txt';
  link.textContent = 'Download inquiry';
  result.replaceChildren(heading, link);
  result.hidden = false;
});
document.getElementById('year').textContent = new Date().getFullYear();
renderServices();
renderCase();
