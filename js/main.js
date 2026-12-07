// =====================================================================
// main.js – The Byte Café
// Team: Partner A __Victor____Murimi___Mutugi___________  Partner B __Brian___Kiprotich_______________
//
// Loaded with <script type="module">, so it runs after the HTML is parsed.
// Work through the PARTS in order. Write a short comment above each
// piece of code you add, saying WHY it is there.
// =====================================================================
import {
  formatPrice, greeting, isOpen, filterByCategory, searchItems,
  orderTotal, countItems, addToOrder, removeFromOrder, decreaseQty,
} from './logic.js';

console.log('main.js is running');                    // PART 0: check the console

// ---------------------------------------------------------------------
// PART 3 – DOM basics: select elements and change their content
// ---------------------------------------------------------------------
const now = new Date();

// 3a. Put the current year into <span id="year"> in the footer

document.querySelector('#year').textContent = now.getFullYear();

// 3b. Put greeting(hour) + "!" into <p id="greeting"> (hour = now.getHours())

document.querySelector('#greeting').textContent = `${greeting(now.getHours())}!`;

// 3c. Use isOpen(day, hour) to fill <p id="open-status">:
//     "Open now" + class is-open, or "Closed – see you soon" + class is-closed
const openStatus = document.querySelector('#open-status');
if (isOpen(now.getDay(), now.getHours())) {
  openStatus.textContent = 'Open now';
  openStatus.classList.add('is-open');
} else {
  openStatus.textContent = 'Closed – see you soon';
  openStatus.classList.add('is-closed');
}




// ---------------------------------------------------------------------
// Application state: the data the page is drawn from
// ---------------------------------------------------------------------
let menu = [];           // PART 8: change to  let menu = [];
let category = 'all';          // the active filter button
let searchText = '';           // what is typed in the search box
let sortOrder = 'name';
let order = loadOrder();                // PART 6: change to  let order = loadOrder();

// ---------------------------------------------------------------------
// PART 4 – Render the menu: create one table row per item
// ---------------------------------------------------------------------
const menuBody = document.querySelector('#menu-body');
const menuStatus = document.querySelector('#menu-status');
const searchInput = document.querySelector('#search');
const sortSelect = document.querySelector('#sort');

// 4a. Return a <tr> with five <td>s: name, description, size, price, Add button
function createRow(item) {
  const tr = document.createElement('tr');
 
  const name = document.createElement('td');
  name.textContent = item.name;
 
  const description = document.createElement('td');
  description.textContent = item.description;
 
  const size = document.createElement('td');
  size.textContent = item.size;
 
  const price = document.createElement('td');
  price.textContent = formatPrice(item.price);
  price.classList.add('num');
 
  const action = document.createElement('td');
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'add-btn';
  button.textContent = 'Add';
  button.dataset.id = item.id;                       // <button data-id="3">
  button.setAttribute('aria-label', `Add ${item.name} to your order`);
  action.append(button);
 
  tr.append(name, description, size, price, action);
  return tr;
}

// 4b. Empty the table body, then add one row per visible item


// ---------------------------------------------------------------------
// PART 5 – Events: filter buttons and the search box
// ---------------------------------------------------------------------
// 5a. Filter buttons (one listener on .filters)
const filters = document.querySelector('.filters');
 
filters.addEventListener('click', (event) => {
  const button = event.target.closest('.filter');
  if (!button) return;                               // clicked between the buttons
 
  category = button.dataset.category;
  for (const b of filters.querySelectorAll('.filter')) {
    b.classList.toggle('is-active', b === button);
  }
  renderMenu();
});


// 5b. Debounce search so filtering waits until typing pauses.
let searchTimer;
searchInput.addEventListener('input', () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    searchText = searchInput.value;
    renderMenu();
  }, 300);
});

sortSelect.addEventListener('change', () => {
  sortOrder = sortSelect.value;
  renderMenu();
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;

  clearTimeout(searchTimer);
  searchInput.value = '';
  searchText = '';
  category = 'all';
  for (const button of filters.querySelectorAll('.filter')) {
    button.classList.toggle('is-active', button.dataset.category === 'all');
  }
  renderMenu();
});

// 5c – change renderMenu(): the first line and the status at the end
function renderMenu() {
  const filtered = searchItems(filterByCategory(menu, category), searchText);
  const visible = filtered.toSorted((a, b) => {
    if (sortOrder === 'price-asc') return a.price - b.price;
    if (sortOrder === 'price-desc') return b.price - a.price;
    return a.name.localeCompare(b.name);
  });
 
  menuBody.replaceChildren();
  for (const item of visible) {
    menuBody.append(createRow(item));
  }
 
  if (visible.length === 0) {
    menuStatus.textContent = 'No items match your search.';
  } else {
    menuStatus.textContent = `Showing ${visible.length} of ${menu.length} items`;
  }
}




// ---------------------------------------------------------------------
// PART 6 – The order: event delegation + localStorage
// ---------------------------------------------------------------------
const orderList = document.querySelector('#order-list');
const orderEmpty = document.querySelector('#order-empty');

// 6a. ONE click listener on menuBody for every Add button
menuBody.addEventListener('click', (event) => {
  const button = event.target.closest('.add-btn');
  if (!button) return;
 
  const id = Number(button.dataset.id);              // data-* values are strings
  const item = menu.find((m) => m.id === id);
  order = addToOrder(order, item);
  saveOrder();
  renderOrder();
});


// 6b. Draw the order (given – read it carefully, you will be asked about it)
function renderOrder() {
  orderList.replaceChildren();
  for (const line of order) {
    const li = document.createElement('li');
    const name = document.createElement('span');
    name.className = 'item-name';
    name.textContent = line.name;

    const decreaseButton = document.createElement('button');
    decreaseButton.type = 'button';
    decreaseButton.className = 'quantity-btn decrease-btn';
    decreaseButton.dataset.id = line.id;
    decreaseButton.textContent = '−';
    decreaseButton.setAttribute('aria-label', `Decrease ${line.name} quantity`);

    const quantity = document.createElement('span');
    quantity.className = 'qty';
    quantity.textContent = `× ${line.qty}`;

    const increaseButton = document.createElement('button');
    increaseButton.type = 'button';
    increaseButton.className = 'quantity-btn increase-btn';
    increaseButton.dataset.id = line.id;
    increaseButton.textContent = '+';
    increaseButton.setAttribute('aria-label', `Increase ${line.name} quantity`);

    const price = document.createElement('span');
    price.className = 'line-price';
    price.textContent = formatPrice(line.price * line.qty);

    const removeButton = document.createElement('button');
    removeButton.type = 'button';
    removeButton.className = 'remove-btn';
    removeButton.dataset.id = line.id;
    removeButton.textContent = '×';
    removeButton.setAttribute('aria-label', `Remove ${line.name} from your order`);

    li.append(name, decreaseButton, quantity, increaseButton, price, removeButton);
    orderList.append(li);
  }

  orderEmpty.hidden = order.length > 0;
  document.querySelector('#order-total').textContent = formatPrice(orderTotal(order));
  document.querySelector('#order-count').textContent = countItems(order);
}

// 6c. Remove buttons (delegation on orderList) and the "Clear order" button
orderList.addEventListener('click', (event) => {
  const button = event.target.closest('.remove-btn, .increase-btn, .decrease-btn');
  if (!button) return;

  const id = Number(button.dataset.id);
  if (button.classList.contains('remove-btn')) {
    order = removeFromOrder(order, id);
  } else if (button.classList.contains('decrease-btn')) {
    order = decreaseQty(order, id);
  } else {
    const item = order.find((line) => line.id === id);
    if (item) order = addToOrder(order, item);
  }
  saveOrder();
  renderOrder();
});
 
document.querySelector('#clear-order').addEventListener('click', () => {
  order = [];
  saveOrder();
  renderOrder();
});


// 6d. saveOrder() and loadOrder() with localStorage

function saveOrder() {
  localStorage.setItem('byteCafeOrder', JSON.stringify(order));
}
 
function loadOrder() {
  const saved = localStorage.getItem('byteCafeOrder');
  return saved ? JSON.parse(saved) : [];
}

// Restore the saved theme and keep the toggle's accessible state in sync.
const themeToggle = document.querySelector('#theme-toggle');
document.body.classList.toggle('dark', localStorage.getItem('byteCafeDarkMode') === 'true');
function updateThemeToggle() {
  const isDark = document.body.classList.contains('dark');
  themeToggle.setAttribute('aria-pressed', String(isDark));
  themeToggle.textContent = isDark ? 'Light mode' : 'Dark mode';
}
updateThemeToggle();
themeToggle.addEventListener('click', () => {
  document.body.classList.toggle('dark');
  localStorage.setItem('byteCafeDarkMode', String(document.body.classList.contains('dark')));
  updateThemeToggle();
});

// ---------------------------------------------------------------------
// PART 7 – Form validation with the Constraint Validation API
// ---------------------------------------------------------------------
const form = document.querySelector('#booking-form');
const result = document.querySelector('#booking-result');

// 7a – switch off the browser's own bubbles: we show our own messages
form.noValidate = true;
 
// 7b – a message for the first problem of a field, or '' if it is valid
function messageFor(input) {
  const v = input.validity;
  if (v.valueMissing) return 'Please fill in this field.';
  if (v.typeMismatch) return 'Please enter a valid email address.';
  if (v.tooShort) return `Please enter at least ${input.minLength} characters.`;
  if (v.rangeUnderflow || v.rangeOverflow) {
    return `Guests must be between ${input.min} and ${input.max}.`;
  }
  if (v.customError) return input.validationMessage;
  return '';
}
 
// 7c – check one field, show its message, return true if it is valid
function checkField(input) {
  if (input.id === 'date' && input.value) {          // our own rule: no past dates
    const d = new Date();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const today = `${d.getFullYear()}-${month}-${day}`;          // e.g. 2026-11-30
    const msg = input.value < today ? 'The date cannot be in the past.' : '';
    input.setCustomValidity(msg);
  }
  const message = messageFor(input);
  document.querySelector(`#${input.id}-error`).textContent = message;
  input.classList.toggle('is-invalid', message !== '');
  input.setAttribute('aria-invalid', message !== '');
  return message === '';
}


// 7d – check a field when the user leaves it
const fields = form.querySelectorAll('input');
for (const input of fields) {
  input.addEventListener('blur', () => checkField(input));
}
 
// 7e – character counter for the message box
const messageBox = document.querySelector('#message');
messageBox.addEventListener('input', () => {
  const count = messageBox.value.length;
  document.querySelector('#message-count').textContent = `${count} / 200 characters`;
});
 
// 7f – on submit: stay on the page, check everything, then show the result
form.addEventListener('submit', (event) => {
  event.preventDefault();
 
  let allValid = true;
  for (const input of fields) {
    if (!checkField(input)) allValid = false;
  }
  if (!allValid) {
    form.querySelector('.is-invalid').focus();
    result.textContent = '';
    return;
  }
 
  const data = Object.fromEntries(new FormData(form));
  result.textContent =
    `Thank you, ${data.name}! Your table for ${data.guests} on ${data.date} is requested.`;
  form.reset();
  document.querySelector('#message-count').textContent = '0 / 200 characters';
});



// ---------------------------------------------------------------------
// PART 8 – Load the menu with fetch() and async/await
// ---------------------------------------------------------------------
// 8a. async function loadMenu() { … }

async function loadMenu() {
  menuStatus.textContent = 'Loading the menu…';
  try {
    const response = await fetch('data/menu.json');
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    menu = await response.json();
    renderMenu();
  } catch (error) {
    console.error('Could not load the menu:', error);
    menuStatus.textContent = 'Sorry, the menu could not be loaded. Please try again.';
    menuStatus.classList.add('is-error');
  }
}

// ---------------------------------------------------------------------
// Start the page
// ---------------------------------------------------------------------
loadMenu();                  // PART 8: replace with loadMenu();
renderOrder();
loadEvents();

async function loadEvents() {
  const eventList = document.querySelector('.event-list');
  const eventStatus = document.querySelector('#events-status');
  eventStatus.textContent = 'Loading events…';
  try {
    const response = await fetch('data/events.json');
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const events = await response.json();
    eventList.replaceChildren();
    for (const event of events) {
      const item = document.createElement('li');
      const day = document.createElement('strong');
      day.textContent = event.day;
      item.append(day, document.createTextNode(` – ${event.title}`));
      if (event.tag) {
        const tag = document.createElement('span');
        tag.className = 'tag';
        tag.textContent = event.tag;
        item.append(' ', tag);
      }
      eventList.append(item);
    }
    eventStatus.textContent = '';
  } catch (error) {
    console.error('Could not load events:', error);
    eventStatus.textContent = 'Sorry, events could not be loaded.';
    eventStatus.classList.add('is-error');
  }
}
