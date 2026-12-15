document.addEventListener('DOMContentLoaded', () => {
  
  // Инициализация переменных
  const cart = [];
  const cartCountElement = document.getElementById('cart-count');
  const pizzaListContainer = document.querySelector('.pizza-list');
  const mapDiv = document.getElementById('map');
  const tabButtons = document.querySelectorAll('.tab-btn');
  const tabPanes = document.querySelectorAll('.tab-pane');
  const shiftsRangeCourier = document.getElementById('shifts-range');
  const incomeResultCourier = document.getElementById('income-result');
  const shiftsRangeMaker = document.getElementById('shifts-range-maker');
  const incomeResultMaker = document.getElementById('income-result-maker');
  const checkoutForm = document.getElementById('checkout-form');
  const cartSidebar = document.getElementById('cart-sidebar');
  const cartButton = document.querySelector('.cart-button');
  
  // Функция открытия/закрытия боковой панели корзины
  cartButton.addEventListener('click', () => {
    cartSidebar.classList.toggle('cart-open');
  });

  // Инициализация карты Leaflet
  const map = L.map(mapDiv).setView([55.7558, 37.6173], 12);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);

  // Полигоны зон доставки
  const greenZone = [
    [55.76, 37.6],
    [55.77, 37.61],
    [55.765, 37.62],
    [55.76, 37.61]
  ];

  const yellowZone = [
    [55.75, 37.59],
    [55.76, 37.6],
    [55.755, 37.61],
    [55.75, 37.6]
  ];

  const redZone = [
    [55.74, 37.58],
    [55.75, 37.59],
    [55.745, 37.6],
    [55.74, 37.59]
  ];

  L.polygon(greenZone, {color: '#00ff00'}).bindPopup('Бесплатно от 800₽').addTo(map);
  L.polygon(yellowZone, {color: '#ffff00'}).bindPopup('Доставка 200₽').addTo(map);
  L.polygon(redZone, {color: '#ff0000'}).bindPopup('Доставка 350₽').addTo(map);

  // Заполнение меню пицц
  const pizzas = [
    {name: 'Маргарита', desc: 'Классическая пицца с томатным соусом и моцареллой.', price: 300},
    {name: 'Пепперони', desc: 'Острый вариант с колбасой пепперони.', price: 350},
    {name: 'Четыре сыра', desc: 'Изобилие сырных вкусов.', price: 400},
    {name: 'Гавайская', desc: 'Необычное сочетание ананаса и ветчины.', price: 450},
    {name: 'Вегетарианская', desc: 'Только овощи и зелень.', price: 380},
    {name: 'Баварская', desc: 'Колбаски, лук и специи.', price: 420},
    {name: 'Доннер', desc: 'Ламаш мясо, помидоры, соус.', price: 480},
    {name: 'Цезарь', desc: 'Курица, листья салата, чесночный соус.', price: 430}
  ];

  pizzas.forEach(pizza => {
    const pizzaItem = document.createElement('div');
    pizzaItem.className = 'pizza-item';
    
    pizzaItem.innerHTML = `
      <h3>${pizza.name}</h3>
      <p>${pizza.desc}</p>
      <p>Цена: ${pizza.price}₽</p>
      <select class="size-select">
        <option value="25">25 см (+0₽)</option>
        <option value="30">30 см (+50₽)</option>
        <option value="35">35 см (+100₽)</option>
      </select>
      <button class="add-to-cart">Добавить в корзину</button>
    `;

    pizzaListContainer.appendChild(pizzaItem);

    // Добавляем обработчики событий
    const addToCartBtn = pizzaItem.querySelector('.add-to-cart');
    const sizeSelect = pizzaItem.querySelector('.size-select');

    addToCartBtn.addEventListener('click', () => {
      const selectedSize = sizeSelect.value;
      const additionalCost = selectedSize === '25' ? 0 : 
                             selectedSize === '30' ? 50 :
                             100;
      
      cart.push({
        name: pizza.name,
        size: `${selectedSize} см`,
        price: pizza.price + additionalCost
      });

      updateCart();
    });
  });

  // Обновление отображения корзины
  function updateCart() {
    cartCountElement.textContent = cart.length;
    renderCartItems();
    calculateTotal();
  }

  // Рендеринг пунктов корзины
  function renderCartItems() {
    const cartItemsContainer = document.querySelector('#checkout-form .cart-items');
    cartItemsContainer.innerHTML = '';

    cart.forEach(item => {
      const cartItem = document.createElement('div');
      cartItem.className = 'cart-item';
      cartItem.textContent = `${item.name}, размер ${item.size}: ${item.price}₽`;
      cartItemsContainer.appendChild(cartItem);
    });
  }

  // Расчёт общей суммы
  function calculateTotal() {
    const deliveryPriceInput = document.getElementById('zone-selected');
    const deliveryPrice = Number(deliveryPriceInput.options[deliveryPriceInput.selectedIndex].dataset.price || 0);
    const subtotal = cart.reduce((acc, curr) => acc + curr.price, 0);
    const totalSum = subtotal + deliveryPrice;

    document.getElementById('total-sum').textContent = totalSum.toFixed(2) + '₽';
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

  // Калькулятор дохода курьеров
  shiftsRangeCourier.addEventListener('input', () => {
    const shifts = shiftsRangeCourier.value;
    const transportType = document.getElementById('transport-type').value;
    const baseRate = transportType === 'bike' ? 1500 : 2000;
    const monthlyIncome = baseRate * shifts * 4;
    
    incomeResultCourier.textContent = `${monthlyIncome}₽`;
  });

  // Калькулятор дохода пиццемейкеров
  shiftsRangeMaker.addEventListener('input', () => {
    const shifts = shiftsRangeMaker.value;
    const scheduleType = document.getElementById('schedule-type').value;
    const baseRate = scheduleType === 'day' ? 1800 : 2200;
    const monthlyIncome = baseRate * shifts * 4;
    
    incomeResultMaker.textContent = `${monthlyIncome}₽`;
  });

  // Отправка данных на вебхук
  async function sendData(data) {
    try {
      await fetch('https://n8n.bimproekt1.ru/webhook/5c204340-98a6-497a-995f-5c5d0184a729', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(data)
      });
      alert('Заявка принята! Уведомление отправлено в Telegram.');
    } catch(error) {
      console.error('Ошибка:', error);
      alert('Произошла ошибка при отправке заявки.');
    }
  }

  // Оформление заказа
  checkoutForm.addEventListener('submit', e => {
    e.preventDefault();
    
    const customerName = document.getElementById('customer-name').value;
    const customerPhone = document.getElementById('customer-phone').value;
    const customerAddress = document.getElementById('customer-address').value;
    const zoneSelected = document.getElementById('zone-selected').value;
    const comment = document.getElementById('comment').value;
    
    const deliveryPrice = Number(document.getElementById('zone-selected').options[
      document.getElementById('zone-selected').selectedIndex
    ].dataset.price || 0);

    const orderData = {
      type: 'order',
      name: customerName,
      phone: customerPhone,
      address: customerAddress,
      zone: zoneSelected,
      items: cart.map(item => `${item.name}, размер ${item.size}`).join(', '),
      deliveryPrice,
      total: calculateTotal(),
      comment
    };

    sendData(orderData);
  });

  // Заявки на вакансии
  document.getElementById('job-app-courier').addEventListener('submit', e => {
    e.preventDefault();
    
    const role = 'Курайер';
    const name = document.getElementById('name').value;
    const contact = document.getElementById('contact').value;
    const schedule = document.getElementById('transport-type').value;
    const estimatedIncome = document.getElementById('income-result').textContent.replace('₽','');
    
    const vacancyData = {
      type: 'vacancy',
      role,
      name,
      phone: contact,
      schedule,
      estimatedIncome
    };

    sendData(vacancyData);
  });

  document.getElementById('job-app-maker').addEventListener('submit', e => {
    e.preventDefault();
    
    const role = 'Пиццемейкер';
    const name = document.getElementById('name-maker').value;
    const contact = document.getElementById('contact-maker').value;
    const schedule = document.getElementById('schedule-type').value;
    const estimatedIncome = document.getElementById('income-result-maker').textContent.replace('₽','');
    
    const vacancyData = {
      type: 'vacancy',
      role,
      name,
      phone: contact,
      schedule,
      estimatedIncome
    };

    sendData(vacancyData);
  });
});
