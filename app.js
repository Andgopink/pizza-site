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
  if (cartButton && cartSidebar) {
    cartButton.addEventListener('click', () => cartSidebar.classList.toggle('cart-open'));
  }
  if (closeCartBtn && cartSidebar) {
    closeCartBtn.addEventListener('click', () => cartSidebar.classList.remove('cart-open'));
  }

  // Синхронизация выбора зоны под картой и в корзине
  if (zoneSelectMap && zoneSelectCart) {
    zoneSelectMap.addEventListener('change', () => {
      zoneSelectCart.selectedIndex = zoneSelectMap.selectedIndex;
      calculateTotal();
    });
    zoneSelectCart.addEventListener('change', () => {
      zoneSelectMap.selectedIndex = zoneSelectCart.selectedIndex;
      calculateTotal();
    });
  }

  // Инициализация карты Leaflet
  if (mapDiv && typeof L !== 'undefined') {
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
  }

  // Меню пицц
  const pizzas = [
    { name: 'Маргарита', desc: 'Классическая пицца с томатным соусом и моцареллой.', price: 300, img: '' },
    { name: 'Пепперони', desc: 'Острый вариант с пикантной колбасой пепперони.', price: 350, img: '' },
    { name: 'Четыре сыра', desc: 'Моцарелла, пармезан, горгонзола и чеддер.', price: 400, img: '' },
    { name: 'Гавайская', desc: 'Сочное сочетание сладкого ананаса и ветчины.', price: 450, img: '' },
    { name: 'Вегетарианская', desc: 'Свежие шампиньоны, перец, томаты и маслины.', price: 380, img: '' },
    { name: 'Баварская', desc: 'Охотничьи колбаски, красный лук и горчичный соус.', price: 420, img: '' },
    { name: 'Мясная', desc: 'Говядина, бекон, пепперони и томатный соус.', price: 480, img: '' },
    { name: 'Цезарь', desc: 'Нежное куриное филе, листья салата и пармезан.', price: 430, img: '' }
  ];

  if (pizzaListContainer) {
    pizzas.forEach(pizza => {
      const pizzaItem = document.createElement('div');
      pizzaItem.className = 'pizza-item';
      pizzaItem.innerHTML = `
        ${pizza.img ? `<img src="${pizza.img}" alt="${pizza.name}" class="pizza-img" onerror="this.style.display='none'">` : ''}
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
  }

  function updateCart() {
    if (cartCountElement) {
      cartCountElement.textContent = cart.length;
    }
    const cartItemsContainer = document.querySelector('#checkout-form .cart-items');
    if (cartItemsContainer) {
      cartItemsContainer.innerHTML = '';
      cart.forEach(item => {
        const div = document.createElement('div');
        div.className = 'cart-item';
        div.textContent = `${item.name} (${item.size}) — ${item.price}₽`;
        cartItemsContainer.appendChild(div);
      });
    }
    calculateTotal();
  }

  function calculateTotal() {
    const deliveryPrice = zoneSelectCart
      ? Number(zoneSelectCart.options[zoneSelectCart.selectedIndex]?.dataset.price || 0)
      : 0;
    const subtotal = cart.reduce((acc, curr) => acc + curr.price, 0);
    const totalSum = subtotal + deliveryPrice;
    const totalSumElement = document.getElementById('total-sum');
    if (totalSumElement) {
      totalSumElement.textContent = `${totalSum} ₽`;
    }
    return totalSum;
  }

  // Переключение вкладок вакансий
  tabButtons.forEach(button => {
    button.addEventListener('click', e => {
      const targetTab = e.target.dataset.target;
      tabButtons.forEach(btn => btn.classList.remove('active'));
      tabPanes.forEach(tab => tab.classList.remove('active'));
      e.target.classList.add('active');
      const targetPane = document.getElementById(targetTab);
      if (targetPane) targetPane.classList.add('active');
    });
  });

  // Калькуляторы дохода
  const updateCourierIncome = () => {
    if (!shiftsRangeCourier || !shiftsValueCourier || !incomeResultCourier) return;
    const shifts = shiftsRangeCourier.value;
    shiftsValueCourier.textContent = `${shifts} смен в неделю`;
    const transportEl = document.getElementById('transport-type');
    const baseRate = transportEl && transportEl.value === 'bike' ? 1500 : 2000;
    incomeResultCourier.textContent = `${baseRate * shifts * 4} ₽`;
  };
  if (shiftsRangeCourier) {
    shiftsRangeCourier.addEventListener('input', updateCourierIncome);
    const transportEl = document.getElementById('transport-type');
    if (transportEl) transportEl.addEventListener('change', updateCourierIncome);
  }

  const updateMakerIncome = () => {
    if (!shiftsRangeMaker || !shiftsValueMaker || !incomeResultMaker) return;
    const shifts = shiftsRangeMaker.value;
    shiftsValueMaker.textContent = `${shifts} смен в неделю`;
    const scheduleEl = document.getElementById('schedule-type');
    const baseRate = scheduleEl && scheduleEl.value === 'day' ? 1800 : 2200;
    incomeResultMaker.textContent = `${baseRate * shifts * 4} ₽`;
  };
  if (shiftsRangeMaker) {
    shiftsRangeMaker.addEventListener('input', updateMakerIncome);
    const scheduleEl = document.getElementById('schedule-type');
    if (scheduleEl) scheduleEl.addEventListener('change', updateMakerIncome);
  }

  // Отправка данных на Webhook n8n (ЗАМЕНИТЕ URL НА ВАШ ВЕБХУК)
 const WEBHOOK_URL = 'https://n8n.bimproekt1.ru/webhook/5c204340-98a6-497a-995f-5c5d0184a729';


  async function sendData(data) {
    try {
      const res = await fetch(WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (!res.ok) throw new Error(`Ошибка сервера: ${res.status}`);
      alert('Заявка принята! Уведомление отправлено в Telegram.');
      return true;
    } catch (error) {
      console.error('Ошибка отправки:', error);
      alert('Произошла ошибка при отправке заявки. Проверьте подключение к n8n.');
      return false;
    }
  }

  // Оформление заказа
  if (checkoutForm) {
    checkoutForm.addEventListener('submit', async e => {
      e.preventDefault();
      if (cart.length === 0) {
        alert('Добавьте хотя бы одну пиццу в корзину!');
        return;
      }
      const deliveryPrice = zoneSelectCart
        ? Number(zoneSelectCart.options[zoneSelectCart.selectedIndex]?.dataset.price || 0)
        : 0;

      const success = await sendData({
        type: 'order',
        name: document.getElementById('customer-name')?.value || '',
        phone: document.getElementById('customer-phone')?.value || '',
        address: document.getElementById('customer-address')?.value || '',
        zone: zoneSelectCart ? zoneSelectCart.value : '',
        deliveryPrice,
        items: cart.map(item => `${item.name} (${item.size}) — ${item.price}₽`).join(', '),
        total: calculateTotal()
      });

      if (success) {
        cart.length = 0;
        updateCart();
        checkoutForm.reset();
        if (cartSidebar) cartSidebar.classList.remove('cart-open');
      }
    });
  }

  // Обработка формы отклика на вакансию (если есть форма #vacancy-form)
  const vacancyForm = document.getElementById('vacancy-form');
  if (vacancyForm) {
    vacancyForm.addEventListener('submit', async e => {
      e.preventDefault();
      const success = await sendData({
        type: 'vacancy',
        name: document.getElementById('applicant-name')?.value || '',
