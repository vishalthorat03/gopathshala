(() => {
  const catalogue = new Map([['Author A', ['Go Basics', 'Go Tests']], ['Author B', ['Concurrency in Go']]]);
  const examples = {
    json: {
      title: 'JSON practice console', label: 'Order records (JSON)',
      sample: '[{"item":"idli","qty":2},{"item":"idli","qty":3}]',
      button: 'Aggregate orders',
      run(input) {
        let data;
        try { data = JSON.parse(input); } catch { return 'Error: enter valid JSON.'; }
        if (!Array.isArray(data)) return 'Error: use a JSON array of order records.';
        const totals = new Map();
        for (const record of data) {
          if (!record || typeof record.item !== 'string' || !record.item.trim() ||
              !Number.isSafeInteger(record.qty) || record.qty < 0) {
            return 'Error: each order needs an item name and a non-negative integer qty.';
          }
          const total = (totals.get(record.item) || 0) + record.qty;
          if (!Number.isSafeInteger(total)) return 'Error: quantity total exceeds the demo limit.';
          totals.set(record.item, total);
        }
        return totals.size ? [...totals].map(([item, total]) => item + ': ' + total).join('\n') : 'No orders.';
      }
    },
    books: {
      title: 'Books API practice console', label: 'Author name',
      sample: 'Author A', button: 'Send GET request',
      run(input) {
        const author = input.trim();
        if (!author) return 'HTTP 400 Bad Request\n{"error":"author is required"}';
        return 'GET /books?author=' + encodeURIComponent(author) + '\nHTTP 200 OK\nContent-Type: application/json\n\n' + JSON.stringify(catalogue.get(author) ?? []);
      }
    }
  };
  function add(tag, value, className) {
    const node = document.createElement(tag);
    if (value) node.textContent = value;
    if (className) node.className = className;
    return node;
  }
  function mount(host) {
    if (host.dataset.ready) return;
    const demo = examples[host.dataset.lessonConsole];
    if (!demo) return;
    host.dataset.ready = 'true';
    const title = add('h3', demo.title);
    const description = add('p', 'Interactive simulation in your browser. Use the full lesson to practise the Go implementation.');
    const form = add('form');
    const label = add('label', demo.label);
    const input = add(host.dataset.lessonConsole === 'json' ? 'textarea' : 'input');
    input.value = demo.sample;
    input.maxLength = 8000;
    if (input.tagName === 'TEXTAREA') input.rows = 3;
    label.append(input);
    const controls = add('div', '', 'console-actions');
    const run = add('button', demo.button);
    run.type = 'submit';
    const reset = add('button', 'Reset sample');
    reset.type = 'button';
    controls.append(run, reset);
    const output = add('pre', demo.run(demo.sample));
    output.setAttribute('role', 'status');
    output.tabIndex = 0;
    form.addEventListener('submit', event => { event.preventDefault(); output.textContent = demo.run(input.value); });
    reset.addEventListener('click', () => { input.value = demo.sample; output.textContent = demo.run(demo.sample); input.focus(); });
    form.append(label, controls);
    host.append(title, description, form, add('p', 'Console output', 'console-output-label'), output);
  }
  function scan(root) {
    if (root.nodeType !== 1) return;
    if (root.matches('[data-lesson-console]')) mount(root);
    root.querySelectorAll('[data-lesson-console]').forEach(mount);
  }
  scan(document.body);
  const main = document.querySelector('#module-content, #lesson');
  if (main) new MutationObserver(records => {
    for (const record of records) for (const node of record.addedNodes) scan(node);
  }).observe(main, {childList:true});
})();
