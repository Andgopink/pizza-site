document.addEventListener('DOMContentLoaded', () => {
  const cart = [];
  const cartCountElement = document.getElementById('cart-count');
  const pizzaListContainer = document.querySelector('.pizza-list');
  const mapDiv = document.getElementById('map');
  const tabButtons = document.querySelectorAll('.tab-btn');
  const tabPanes = document.querySelectorAll('.tab-pane');
  const shiftsRangeCourier = document.getElementById('shifts-range');
  const shiftsValueCourier = document.getElementById('shifts-value');
  const incomeResultCourier = document.getElementById('income-result');
  const shiftsRangeMaker = document.getElementById('shifts-range-maker');
  const shiftsValueMaker = document.getElementById('shifts-value-maker');
  const incomeResultMaker = document.getElementById('income-result-maker');
  const checkoutForm = document.getElementById('checkout-form');
  const cartSidebar = document.getElementById('cart-sidebar');
  const cartButton = document.querySelector('.cart-button');
  const closeCartBtn = document.getElementById('close-cart');
  const zoneSelectMap = document.getElementById('zone-select');
  const zoneSelectCart = document.getElementById('zone-selected');

  // Открытие и закрытие корзины
  cartButton.addEventListener('click', () => cartSidebar.classList.toggle('cart-open'));
  if (closeCartBtn) {
    closeCartBtn.addEventListener('click', () => cartSidebar.classList.remove('cart-open'));
  }

  // Синхронизация выбора зоны под картой и в корзине
  zoneSelectMap.addEventListener('change', () => {
    zoneSelectCart.selectedIndex = zoneSelectMap.selectedIndex;
    calculateTotal();
  });
  zoneSelectCart.addEventListener('change', () => {
    zoneSelectMap.selectedIndex = zoneSelectCart.selectedIndex;
    calculateTotal();
  });

  // Инициализация карты Leaflet
  const map = L.map(mapDiv).setView([55.7558, 37.6173], 12);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors'
  }).addTo(map);

  const greenZone = [[55.76, 37.6], [55.77, 37.61], [55.765, 37.62], [55.76, 37.61]];
  const yellowZone = [[55.75, 37.59], [55.76, 37.6], [55.755, 37.61], [55.75, 37.6]];
  const redZone = [[55.74, 37.58], [55.75, 37.59], [55.745, 37.6], [55.74, 37.59]];

  L.polygon(greenZone, { color: '#28a745' }).bindPopup('Зеленая зона: Бесплатно от 800₽').addTo(map);
  L.polygon(yellowZone, { color: '#ffc107' }).bindPopup('Желтая зона: Доставка 200₽').addTo(map);
  L.polygon(redZone, { color: '#dc3545' }).bindPopup('Красная зона: Доставка 350₽').addTo(map);

  // Меню пицц с фотографиями
  const pizzas = [
    { name: 'Маргарита', desc: 'Классическая пицца с томатным соусом и моцареллой.', price: 300, img: 'https://unsplash.com' },
    { name: 'Пепперони', desc: 'Острый вариант с пикантной колбасой пепперони.', price: 350, img: 'https://unsplash.com' },
    { name: 'Четыре сыра', desc: 'Моцарелла, пармезан, горгонзола и чеддер.', price: 400, img: 'https://unsplash.com' },
    { name: 'Гавайская', desc: 'Сочное сочетание сладкого ананаса и ветчины.', price: 450, img: 'https://unsplash.com' },
    { name: 'Вегетарианская', desc: 'Свежие шампиньоны, перец, томаты и маслины.', price: 380, img: 'https://unsplash.com' },
    { name: 'Баварская', desc: 'Охотничьи колбаски, красный лук и горчичный соус.', price: 420, img: 'https://unsplash.com' },
    { name: 'Мясная', desc: 'Говядина, бекон, пепперони и томатный соус.', price: 480, img: 'https://unsplash.com' },
    { name: 'Цезарь', desc: 'Нежное куриное филе, листья салата и пармезан.', price: 430, img: 'https://unsplash.com' }
  ];

  pizzas.forEach(pizza => {
    const pizzaItem = document.createElement('div');
    pizzaItem.className = 'pizza-item';
    pizzaItem.innerHTML = `
      <img src="${pizza.img}" alt="${pizza.name}" class="pizza-img" onerror="this.style.display='none'">
      <h3>${pizza.name}</h3>
      <p>${pizza.desc}</p>
      <p><strong>Цена: от ${pizza.price}₽</strong></p>
      <select class="size-select">
        <option value="25">25 см (+0₽)</option>
        <option value="30">30 см (+50₽)</option>
        <option value="35">35 см (+100₽)</option>
      </select>
      <button type="button" class="add-to-cart">Добавить в корзину</button>
    `;
    pizzaListContainer.appendChild(pizzaItem);

    const addToCartBtn = pizzaItem.querySelector('.add-to-cart');
    const sizeSelect = pizzaItem.querySelector('.size-select');

    addToCartBtn.addEventListener('click', () => {
      const selectedSize = sizeSelect.value;
      const additionalCost = selectedSize === '25' ? 0 : selectedSize === '30' ? 50 : 100;
      cart.push({
        name: pizza.name,
        size: `${selectedSize} см`,
        price: pizza.price + additionalCost
      });
      updateCart();
    });
  });

  function updateCart() {
    cartCountElement.textContent = cart.length;
    const cartItemsContainer = document.querySelector('#checkout-form .cart-items');
    cartItemsContainer.innerHTML = '';
    cart.forEach(item => {
      const div = document.createElement('div');
      div.className = 'cart-item';
      div.textContent = `${item.name} (${item.size}) — ${item.price}₽`;
      cartItemsContainer.appendChild(div);
    });
    calculateTotal();
  }

  function calculateTotal() {
    const deliveryPrice = Number(zoneSelectCart.options[zoneSelectCart.selectedIndex].dataset.price || 0);
    const subtotal = cart.reduce((acc, curr) => acc + curr.price, 0);
    const totalSum = subtotal + deliveryPrice;
    document.getElementById('total-sum').textContent = `${totalSum} ₽`;
    return totalSum;
  }

  // Переключение вкладок вакансий
  tabButtons.forEach(button => {
    button.addEventListener('click', e => {
      const targetTab = e.target.dataset.target;
      tabButtons.forEach(btn => btn.classList.remove('active'));
      tabPanes.forEach(tab => tab.classList.remove('active'));
      e.target.classList.add('active');
      document.getElementById(targetTab).classList.add('active');
    });
  });

  // Калькуляторы дохода
  const updateCourierIncome = () => {
    const shifts = shiftsRangeCourier.value;
    shiftsValueCourier.textContent = `${shifts} смен в неделю`;
    const baseRate = document.getElementById('transport-type').value === 'bike' ? 1500 : 2000;
    incomeResultCourier.textContent = `${baseRate * shifts * 4} ₽`;
  };
  shiftsRangeCourier.addEventListener('input', updateCourierIncome);
  document.getElementById('transport-type').addEventListener('change', updateCourierIncome);

  const updateMakerIncome = () => {
    const shifts = shiftsRangeMaker.value;
    shiftsValueMaker.textContent = `${shifts} смен в неделю`;
    const baseRate = document.getElementById('schedule-type').value === 'day' ? 1800 : 2200;
    incomeResultMaker.textContent = `${baseRate * shifts * 4} ₽`;
  };
  shiftsRangeMaker.addEventListener('input', updateMakerIncome);
  document.getElementById('schedule-type').addEventListener('change', updateMakerIncome);

  // Отправка данных на Webhook n8n
  const WEBHOOK_URL = 'https://bimproekt1.ru';

  async function sendData(data) {
    try {
      const res = await fetch(WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (!res.ok) throw new Error('Ошибка сервера');
      alert('Заявка принята! Уведомление отправлено в Telegram.');
    } catch (error) {
      console.error('Ошибка:', error);
      alert('Произошла ошибка при отправке заявки.');
    }
  }

  // Оформление заказа
  checkoutForm.addEventListener('submit', e => {
    e.preventDefault();
    if (cart.length === 0) {
      alert('Добавьте хотя бы одну пиццу в корзину!');
      return;
    }
    const deliveryPrice = Number(zoneSelectCart.options[zoneSelectCart.selectedIndex].dataset.price || 0);
    sendData({
      type: 'order',
      name: document.getElementById('customer-name').value,
      phone: document.getElementById('customer-phone').value,
      address: document.getElementById('customer-address').value,
      zone: zoneSelectCart.value,
      items: cart.map(item => `${item.name} (${item.size})`).join(', '),
      deliveryPrice,
      total: calculateTotal(),
      comment: document.getElementById('comment').value
    });
  });

  // Отклик курьера
  document.getElementById('job-app-courier').addEventListener('submit', e => {
    e.preventDefault();
    sendData({
      type: 'vacancy',
      role: 'Курьер',
      name: document.getElementById('name').value,
      phone: document.getElementById('contact').value,
      schedule: `${shiftsRangeCourier.value} смен/нед (${document.getElementById('transport-type').value})`,
      estimatedIncome: incomeResultCourier.textContent
    });
  });

  // Отклик пиццемейкера
  document.getElementById('job-app-maker').addEventListener('submit', e => {
    e.preventDefault();
    sendData({
      type: 'vacancy',
      role: 'Пиццемейкер',
      name: document.getElementById('name-maker').value,
      phone: document.getElementById('contact-maker').value,
      schedule: `${shiftsRangeMaker.value} смен/нед (${document.getElementById('schedule-type').value})`,
      estimatedIncome: incomeResultMaker.textContent
    });
  });
});
