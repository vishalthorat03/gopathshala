(() => {
  const adapter = window.goPathshalaProgress;
  if (!adapter) return;
  let account = null;
  let version = null;
  let ready = false;
  async function api(path, method = 'GET', data) {
    const response = await fetch('/api/' + path, { method, credentials:'same-origin', cache:'no-store',
      ...(data === undefined ? {} : {headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}) });
    const type = response.headers.get('Content-Type') || '';
    const result = type.includes('application/json') ? await response.json() : {};
    if (!response.ok || !type.includes('application/json')) {
      const error = new Error(result.error || 'Accounts are temporarily unavailable.');
      error.status = response.status;
      throw error;
    }
    return result;
  }
  const toolbar = document.createElement('div');
  toolbar.className = 'account-toolbar';
  const dialog = document.createElement('dialog');
  dialog.className = 'account-dialog';
  dialog.setAttribute("aria-labelledby", "account-dialog-heading");
  dialog.innerHTML = "<form><div class=\"dialog-heading\"><h2 id=\"account-dialog-heading\">Sign in</h2><button type=\"button\" data-close aria-label=\"Close account dialog\">Close</button></div><p class=\"dialog-description\">Sign in to save your lesson progress.</p><label>Email<input name=\"email\" type=\"email\" autocomplete=\"email\" required></label><label data-password>Password<input name=\"password\" type=\"password\" autocomplete=\"current-password\" required></label><button class=\"account-submit\" type=\"submit\">Sign in</button><div class=\"account-options\"><button type=\"button\" data-mode=\"register\">Create account</button><button type=\"button\" data-mode=\"reset-password\">Forgot password?</button><button type=\"button\" data-mode=\"login\" hidden>Back to sign in</button></div><p role=\"status\" class=\"account-feedback\"></p></form>";
  document.body.append(dialog);
  const form = dialog.querySelector('form');
  const message = dialog.querySelector('[role=status]');
  let mode = "login";
  const submit = form.querySelector("[type=submit]");
  const password = form.elements.password;
  const views = {login:["Sign in","Sign in to save your lesson progress."],register:["Create account","Use a password with at least 12 characters."],"reset-password":["Reset password","Enter your account email to receive a reset link."]};
  function setMode(next) {
    mode = next;
    const reset = next === "reset-password";
    dialog.querySelector("h2").textContent = views[next][0];
    dialog.querySelector(".dialog-description").textContent = views[next][1];
    submit.textContent = reset ? "Send reset email" : views[next][0];
    form.querySelector("[data-password]").hidden = reset;
    password.required = !reset;
    password.disabled = reset;
    password.value = "";
    password.autocomplete = next === "register" ? "new-password" : "current-password";
    password.minLength = next === "register" ? 12 : 0;
    for (const button of form.querySelectorAll("[data-mode]")) button.hidden = next === "login" ? button.dataset.mode === "login" : button.dataset.mode !== "login";
    message.textContent = "";
  }
  for (const button of form.querySelectorAll("[data-mode]")) button.onclick = () => { setMode(button.dataset.mode); form.elements.email.focus(); };
  dialog.addEventListener("close", () => { form.reset(); setMode("login"); });
  const status = document.createElement('span');
  status.setAttribute('role','status');
  function button(label, handler) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.onclick = async () => {
      for (const control of toolbar.querySelectorAll('button')) control.disabled = true;
      try { await handler(); }
      catch (error) { status.textContent = error.message; }
      finally { for (const control of toolbar.querySelectorAll('button')) control.disabled = false; }
    };
    return button;
  }
  async function load() {
    const saved = await api('progress/' + adapter.bucket);
    version = saved.version;
    ready = true;
    if (saved.progress) adapter.write(saved.progress);
    status.textContent = saved.progress ? 'Saved progress loaded.' : 'No saved progress yet.';
  }
  function render() {
    if (!toolbar.isConnected) document.querySelector('#account-mount').append(toolbar);
    if (!account) {
      toolbar.replaceChildren(button('Sign in', () => { message.textContent=''; dialog.showModal(); }));
      return;
    }
    const menu = document.createElement("details");
    menu.className = "account-menu";
    const summary = document.createElement("summary");
    summary.textContent = "Account";
    const actions = document.createElement("div");
    actions.className = "account-actions";
    actions.append(
      button("Save progress", async () => {
        if (!ready) throw new Error("Load your account progress before saving.");
        version = (await api("progress/" + adapter.bucket, "PUT", {progress:adapter.read(),version})).version;
        status.textContent = "Progress saved.";
      }),
      button("Load saved progress", load),
      button("Sign out", async () => {
        await api("logout", "POST", {});
        account = null; ready = false; version = null;
        adapter.clear();
        status.textContent = "Signed out. Guest progress is temporary.";
        render();
      }));
    menu.append(summary, actions, status);
    toolbar.replaceChildren(menu);
  }
  dialog.querySelector('[data-close]').onclick = () => dialog.close();
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const action = mode;
    const email = form.elements.email.value;
    const request = action === 'reset-password' ? {email} : {email,password:form.elements.password.value};
    const controls = [...form.querySelectorAll('button')];
    controls.forEach(control => control.disabled = true);
    try {
      const result = await api(action, 'POST', request);
      if (action === 'reset-password') { message.textContent = result.message; return; }
      account = result;
      form.reset();
      dialog.close();
      render();
      await load();
    } catch (error) { (dialog.open ? message : status).textContent = error.message; }
    finally { controls.forEach(control => control.disabled = false); }
  });
  (async () => {
    try { account = await api('session'); }
    catch (error) { if (error.status === 401) render(); return; }
    render();
    try { await load(); } catch (error) { status.textContent = error.message; }
  })();
})();
