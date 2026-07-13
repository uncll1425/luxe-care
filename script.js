// Плавный скролл
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Анимация при скролле
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
        }
    });
}, observerOptions);

document.querySelectorAll('.product-card, .feature, .about-content, .contact-content, .review-card').forEach(el => {
    // Проверяем виден ли элемент уже при загрузке
    const rect = el.getBoundingClientRect();
    const isVisible = rect.top < window.innerHeight && rect.bottom > 0;
    
    if (isVisible) {
        // Элемент уже в viewport — сразу показываем без анимации
        el.classList.add('visible');
    } else {
        // Элемент вне viewport — добавляем анимацию появления
        el.classList.add('animate-on-scroll');
        observer.observe(el);
    }
});

// Навигация с эффектом
let lastScroll = 0;
const nav = document.querySelector('.glass-nav');

window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;

    if (currentScroll <= 0) {
        nav.classList.remove('scroll-up');
        return;
    }

    if (currentScroll > lastScroll && !nav.classList.contains('scroll-down')) {
        nav.classList.add('scroll-down');
        nav.classList.remove('scroll-up');
    } else if (currentScroll < lastScroll && nav.classList.contains('scroll-down')) {
        nav.classList.remove('scroll-down');
        nav.classList.add('scroll-up');
    }
    lastScroll = currentScroll;
});

// Данные товаров
const products = [
  { id: 1, name: 'Увлажняющий крем', price: 2990, svg: 'cream' },
  { id: 2, name: 'Сыворотка с витамином C', price: 3490, svg: 'serum' },
  { id: 3, name: 'Ночной восстанавливающий крем', price: 3290, svg: 'night' },
  { id: 4, name: 'Очищающий гель', price: 1490, svg: 'gel' }
];

// Корзина
let cart = [];
let cartCount = 0;
let promoApplied = false;
const PROMO_CODE = 'LUXE10';
const DISCOUNT = 0.1;

// DOM элементы корзины
const cartOverlay = document.getElementById('cartOverlay');
const cartDrawer = document.getElementById('cartDrawer');
const cartClose = document.getElementById('cartClose');
const cartItems = document.getElementById('cartItems');
const totalPrice = document.getElementById('totalPrice');
const totalPriceDiscounted = document.getElementById('totalPriceDiscounted');
const cartCountEl = document.querySelector('.cart-count');
const checkoutBtn = document.getElementById('checkoutBtn');
const promoInput = document.getElementById('promoInput');
const promoApply = document.getElementById('promoApply');
const promoMessage = document.getElementById('promoMessage');

// DOM элементы checkout
const checkoutModal = document.getElementById('checkoutModal');
const checkoutOverlay = document.getElementById('checkoutOverlay');
const checkoutClose = document.getElementById('checkoutClose');
const returnToShopBtn = document.getElementById('returnToShopBtn');

// Функция открытия корзины
function openCart() {
    cartOverlay.classList.add('active');
    cartDrawer.classList.add('active');
    document.body.style.overflow = 'hidden';
}

// Функция закрытия корзины
function closeCart() {
    // Анимация закрытия — уезжает вправо и сжимается как Mac окно в иконку
    cartDrawer.style.transition = 'transform 0.45s cubic-bezier(0.55, 0, 1, 0.45), opacity 0.3s ease';
    cartDrawer.style.transform = 'translateX(calc(100% + 32px)) scale(0.3)';
    cartDrawer.style.opacity = '0';
    cartOverlay.classList.remove('active');
    setTimeout(() => {
        cartDrawer.classList.remove('active');
        // Сбрасываем inline стили чтобы CSS снова управлял transition
        cartDrawer.style.transition = '';
        cartDrawer.style.transform = '';
        cartDrawer.style.opacity = '';
    }, 420);
    document.body.style.overflow = '';
}

// ===== POPUP БЫСТРОГО ПРОСМОТРА =====
const productPopup = document.getElementById('productPopup');
const productPopupOverlay = document.getElementById('productPopupOverlay');
const popupClose = document.getElementById('popupClose');

// Данные продуктов
const productsData = {
    1: {
        description: 'Глубокое увлажнение и питание кожи. Гиалуроновая кислота притягивает и удерживает влагу на 72 часа. Натуральные масла восстанавливают липидный барьер.',
        volumes: ['30 мл', '50 мл', '100 мл'],
        prices: { '30 мл': 1990, '50 мл': 2990, '100 мл': 4990 },
        image: 'Cream.jpg'
    },
    2: {
        description: 'Осветление и защита от свободных радикалов. 15% стабилизированного витамина C выравнивает тон и придаёт сияние уже через 2 недели применения.',
        volumes: ['20 мл', '30 мл'],
        prices: { '20 мл': 2490, '30 мл': 3490 },
        image: 'vitamin c serum.jpg'
    },
    3: {
        description: 'Регенерация кожи во время сна. Ретинол и пептиды активируют обновление клеток, разглаживают морщины и восстанавливают упругость за ночь.',
        volumes: ['50 мл', '100 мл'],
        prices: { '50 мл': 3290, '100 мл': 5490 },
        image: 'night cream.jpg'
    },
    4: {
        description: 'Мягкое очищение без ощущения стянутости. Алоэ вера успокаивает кожу, чайное дерево нейтрализует бактерии. Подходит для чувствительной кожи.',
        volumes: ['150 мл', '250 мл'],
        prices: { '150 мл': 1490, '250 мл': 2190 },
        image: 'face gel.jpg'
    },
    5: {
        description: 'Мгновенное увлажнение и охлаждение. Лёгкая текстура геля мгновенно впитывается, не оставляя ощущения липкости. Идеален как база под макияж.',
        volumes: ['50 мл', '100 мл'],
        prices: { '50 мл': 2190, '100 мл': 3490 },
        image: 'Cream.jpg'
    },
    6: {
        description: 'Надёжная защита от UVA и UVB лучей SPF 50+. Невидимая формула не белит, не забивает поры. Обязательный шаг любого ухода за кожей.',
        volumes: ['50 мл'],
        prices: { '50 мл': 2490 },
        image: 'Cream.jpg'
    }
};

function openProductPopup(card) {
    const productId = card.getAttribute('data-product-id');
    const img = card.querySelector('.product-image img');
    const name = card.querySelector('.product-name');
    const category = card.querySelector('.product-category');
    const data = productsData[productId] || {};
    const prices = data.prices || {};
    const volumes = data.volumes || ['50 мл'];

    // Заполняем popup
    document.getElementById('popupImage').src = img ? img.src : '';
    document.getElementById('popupImage').alt = name ? name.textContent : '';
    document.getElementById('popupName').textContent = name ? name.textContent : '';
    document.getElementById('popupCategory').textContent = category ? category.textContent : '';
    document.getElementById('popupDescription').textContent = data.description || '';

    // Устанавливаем цену первого объёма
    const firstPrice = prices[volumes[0]] || 0;
    document.getElementById('popupPrice').textContent = formatPrice(firstPrice);

    // Кнопки объёмов с ценами
    const volumesEl = document.getElementById('popupVolumes');
    volumesEl.innerHTML = '';
    volumes.forEach((vol, i) => {
        const btn = document.createElement('button');
        btn.className = 'volume-btn' + (i === 0 ? ' selected' : '');
        const volPrice = prices[vol] || 0;
        btn.innerHTML = `<span class="vol-size">${vol}</span><span class="vol-price">${formatPrice(volPrice)}</span>`;
        btn.setAttribute('data-price', volPrice);
        btn.setAttribute('data-volume', vol);
        btn.addEventListener('click', () => {
            volumesEl.querySelectorAll('.volume-btn').forEach(b => b.classList.remove('selected'));
            btn.classList.add('selected');
            document.getElementById('popupPrice').textContent = formatPrice(volPrice);
        });
        volumesEl.appendChild(btn);
    });

    // Сохраняем productId и данные для кнопки В корзину
    const popupBtn = document.getElementById('popupAddToCart');
    if (popupBtn) {
        popupBtn.setAttribute('data-current-product-id', productId);
    }

    // Показываем
    productPopupOverlay.style.display = 'block';
    productPopup.style.display = 'grid';
    requestAnimationFrame(() => {
        productPopupOverlay.classList.add('active');
        productPopup.classList.add('active');
    });
    document.body.style.overflow = 'hidden';
}

function closeProductPopup() {
    productPopupOverlay.classList.remove('active');
    productPopup.classList.remove('active');
    setTimeout(() => {
        productPopupOverlay.style.display = 'none';
        productPopup.style.display = 'none';
        document.body.style.overflow = '';
    }, 350);
}

// Открытие по клику на карточку или quick view
document.querySelectorAll('.product-card').forEach(card => {
    card.addEventListener('click', (e) => {
        if (e.target.closest('.add-to-cart') || e.target.closest('.popup-add-to-cart')) return;
        openProductPopup(card);
    });
});

if (popupClose) popupClose.addEventListener('click', closeProductPopup);
if (productPopupOverlay) productPopupOverlay.addEventListener('click', closeProductPopup);

// Кнопка "В корзину" внутри popup
const popupAddToCart = document.getElementById('popupAddToCart');
if (popupAddToCart) {
    popupAddToCart.addEventListener('click', () => {
        const currentProductId = parseInt(popupAddToCart.getAttribute('data-current-product-id'));
        if (!currentProductId) return;

        // Берём выбранный объём и цену
        const selectedVolumeBtn = document.querySelector('.volume-btn.selected');
        const selectedPrice = selectedVolumeBtn ? parseFloat(selectedVolumeBtn.getAttribute('data-price')) : null;
        const selectedVolume = selectedVolumeBtn ? selectedVolumeBtn.getAttribute('data-volume') : null;

        // Добавляем с ценой выбранного объёма
        addToCart(currentProductId, selectedPrice, selectedVolume);

        // Анимация кнопки
        popupAddToCart.textContent = 'Добавлено ✓';
        popupAddToCart.style.background = 'linear-gradient(135deg, #4CAF50, #66BB6A)';
        setTimeout(() => {
            popupAddToCart.textContent = 'В корзину';
            popupAddToCart.style.background = '';
            closeProductPopup();
        }, 1200);
    });
}

// Закрытие по Escape
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeProductPopup();
});

// Обработчик клика на иконку корзины
const cartBtn = document.querySelector('.cart-btn');
if (cartBtn) {
    cartBtn.addEventListener('click', openCart);
}

// Обработчик закрытия корзины
if (cartClose) {
    cartClose.addEventListener('click', closeCart);
}

// Обработчик клика на overlay
if (cartOverlay) {
    cartOverlay.addEventListener('click', closeCart);
}

// Функция получения SVG для товара
function getProductSVG(productId) {
    const svgs = {
        1: `<svg viewBox="0 0 200 200" class="product-svg">
            <defs>
                <linearGradient id="creamGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" style="stop-color:#c9a96e;stop-opacity:0.8" />
                    <stop offset="100%" style="stop-color:#e8d5b7;stop-opacity:0.6" />
                </linearGradient>
            </defs>
            <rect x="70" y="40" width="60" height="130" rx="10" fill="url(#creamGrad1)" stroke="#c9a96e" stroke-width="2"/>
            <rect x="80" y="20" width="40" height="25" rx="5" fill="#c9a96e"/>
            <rect x="85" y="25" width="30" height="15" rx="3" fill="#e8d5b7"/>
        </svg>`,
        2: `<svg viewBox="0 0 200 200" class="product-svg">
            <defs>
                <linearGradient id="serumGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" style="stop-color:#93c5fd;stop-opacity:0.8" />
                    <stop offset="100%" style="stop-color:#bfdbfe;stop-opacity:0.6" />
                </linearGradient>
            </defs>
            <rect x="75" y="50" width="50" height="120" rx="8" fill="url(#serumGrad)" stroke="#93c5fd" stroke-width="2"/>
            <rect x="85" y="30" width="30" height="25" rx="5" fill="#93c5fd"/>
            <rect x="90" y="35" width="20" height="15" rx="3" fill="#bfdbfe"/>
        </svg>`,
        3: `<svg viewBox="0 0 200 200" class="product-svg">
            <defs>
                <linearGradient id="nightGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" style="stop-color:#c4b5fd;stop-opacity:0.8" />
                    <stop offset="100%" style="stop-color:#ddd6fe;stop-opacity:0.6" />
                </linearGradient>
            </defs>
            <rect x="65" y="35" width="70" height="130" rx="12" fill="url(#nightGrad)" stroke="#c4b5fd" stroke-width="2"/>
            <rect x="75" y="15" width="50" height="25" rx="6" fill="#c4b5fd"/>
            <rect x="80" y="20" width="40" height="15" rx="4" fill="#ddd6fe"/>
        </svg>`,
        4: `<svg viewBox="0 0 200 200" class="product-svg">
            <defs>
                <linearGradient id="gelGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" style="stop-color:#a5f3fc;stop-opacity:0.8" />
                    <stop offset="100%" style="stop-color:#cffafe;stop-opacity:0.6" />
                </linearGradient>
            </defs>
            <rect x="70" y="45" width="60" height="125" rx="10" fill="url(#gelGrad)" stroke="#a5f3fc" stroke-width="2"/>
            <rect x="80" y="25" width="40" height="25" rx="5" fill="#a5f3fc"/>
            <rect x="85" y="30" width="30" height="15" rx="3" fill="#cffafe"/>
        </svg>`
    };
    return svgs[productId] || '';
}

// Функция добавления товара в корзину
function addToCart(productId, customPrice, customVolume) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    // Используем кастомную цену если передана
    const price = customPrice || product.price;
    const volumeLabel = customVolume || '';

    // Ключ уникальности: id + объём (один товар в разных объёмах — разные позиции)
    const cartKey = productId + (customVolume ? '_' + customVolume : '');
    const existingItem = cart.find(item => item.cartKey === cartKey);
    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({ ...product, price, volume: volumeLabel, cartKey, quantity: 1 });
    }

    updateCartCount();
    renderCart();
}

// Функция обновления счётчика корзины
function updateCartCount() {
    cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCountEl.textContent = cartCount;
}

// Функция изменения количества товара
function updateQuantity(cartKey, delta) {
    const item = cart.find(item => item.cartKey === cartKey || item.id === parseInt(cartKey));
    if (!item) return;

    item.quantity += delta;
    if (item.quantity <= 0) {
        removeFromCart(productId);
    } else {
        updateCartCount();
        renderCart();
    }
}

// Функция удаления товара из корзины
function removeFromCart(productId) {
    const itemElement = document.querySelector(`[data-cart-item="${productId}"]`);
    if (itemElement) {
        itemElement.classList.add('removing');
        setTimeout(() => {
            cart = cart.filter(item => item.id !== productId);
            updateCartCount();
            renderCart();
        }, 300);
    }
}

// Функция расчёта итоговой суммы
function calculateTotal() {
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    if (promoApplied) {
        return {
            original: total,
            discounted: total * (1 - DISCOUNT)
        };
    }
    return { original: total, discounted: null };
}

// Функция форматирования цены
function formatPrice(price) {
    return new Intl.NumberFormat('ru-RU').format(Math.round(price)) + ' ₽';
}

// Функция отрисовки корзины
function renderCart() {
    if (cart.length === 0) {
        cartItems.innerHTML = '<div class="cart-empty">Корзина пуста 🛍</div>';
        totalPrice.textContent = '0 ₽';
        totalPriceDiscounted.textContent = '';
        checkoutBtn.disabled = true;
        return;
    }

    checkoutBtn.disabled = false;

    cartItems.innerHTML = cart.map(item => {
        const imgSrc = productsData[item.id] ? productsData[item.id].image : null;
        const imgHtml = imgSrc
            ? `<div class="cart-item-image"><img src="${imgSrc}" alt="${item.name}"></div>`
            : `<div class="cart-item-image">${getProductSVG(item.id)}</div>`;
        const volumeLabel = item.volume ? `<div class="cart-item-volume">${item.volume}</div>` : '';
        return `
        <div class="cart-item" data-cart-key="${item.cartKey}">
            ${imgHtml}
            <div class="cart-item-info">
                <div class="cart-item-name">${item.name}</div>
                ${volumeLabel}
                <div class="cart-item-price">${formatPrice(item.price)}</div>
                <div class="cart-item-quantity">
                    <button class="quantity-btn" onclick="updateQuantity('${item.cartKey}', -1)">−</button>
                    <span class="quantity-value">${item.quantity}</span>
                    <button class="quantity-btn" onclick="updateQuantity('${item.cartKey}', 1)">+</button>
                </div>
                <div class="cart-item-total">${formatPrice(item.price * item.quantity)}</div>
            </div>
            <button class="cart-item-remove" onclick="removeFromCart('${item.cartKey}')">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
            </button>
        </div>`;
    }).join('');

    const totals = calculateTotal();

    // Запускаем анимацию перед сменой значения
    totalPrice.classList.add('price-animating');

    setTimeout(() => {
        if (totals.discounted) {
            totalPrice.textContent = formatPrice(totals.original);
            totalPrice.classList.add('strikethrough');
            totalPriceDiscounted.textContent = formatPrice(totals.discounted);
            totalPriceDiscounted.style.display = 'inline';
        } else {
            totalPrice.textContent = formatPrice(totals.original);
            totalPrice.classList.remove('strikethrough');
            totalPriceDiscounted.textContent = '';
            totalPriceDiscounted.style.display = 'none';
        }
        totalPrice.classList.remove('price-animating');
    }, 200);
}

// Обработчики кнопок "В корзину"
const addToCartButtons = document.querySelectorAll('.add-to-cart');
addToCartButtons.forEach(button => {
    button.addEventListener('click', function() {
        const productId = parseInt(this.getAttribute('data-product-id'));
        addToCart(productId);

        // Анимация кнопки
        const span = this.querySelector('span');
        const originalText = span.textContent;
        span.textContent = 'Добавлено ✓';
        this.style.background = '#4CAF50';

        setTimeout(() => {
            span.textContent = originalText;
            this.style.background = '';
        }, 1500);

        // Анимация счётчика
        cartCountEl.style.transform = 'scale(1.3)';
        setTimeout(() => {
            cartCountEl.style.transform = 'scale(1)';
        }, 200);
    });
});

// Функция применения промокода
function applyPromoCode() {
    const code = promoInput.value.trim().toUpperCase();

    if (code === PROMO_CODE && !promoApplied) {
        promoApplied = true;
        promoMessage.innerHTML = '<span class="success">✓ Промокод применён! Скидка 10%</span>';
        promoMessage.classList.add('success');
        promoInput.disabled = true;
        promoApply.disabled = true;

        // Конфетти анимация
        createConfetti(promoInput);

        renderCart();
    } else if (promoApplied) {
        promoMessage.innerHTML = '<span class="success">Промокод уже применён</span>';
        promoMessage.classList.add('success');
    } else {
        promoMessage.innerHTML = '<span class="error">Неверный промокод</span>';
        promoMessage.classList.add('error');
        // Анимация встряхивания
        promoInput.classList.add('shake');
        setTimeout(() => promoInput.classList.remove('shake'), 500);
    }
}

// Обработчик применения промокода
if (promoApply) {
    promoApply.addEventListener('click', applyPromoCode);
}

// Обработчик нажатия Enter в поле промокода
if (promoInput) {
    promoInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            applyPromoCode();
        }
    });
}

// Функция открытия checkout
function openCheckout() {
    checkoutOverlay.classList.add('active');
    checkoutModal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

// Функция закрытия checkout
function closeCheckout() {
    checkoutOverlay.classList.remove('active');
    checkoutModal.classList.remove('active');
    document.body.style.overflow = '';
}

// Обработчик закрытия checkout
if (checkoutClose) {
    checkoutClose.addEventListener('click', closeCheckout);
}

// Обработчик клика на overlay
if (checkoutOverlay) {
    checkoutOverlay.addEventListener('click', closeCheckout);
}

// Обработчик кнопки "В корзину"
if (checkoutBtn) {
    checkoutBtn.addEventListener('click', () => {
        if (cart.length === 0) return;

        closeCart();
        openCheckout();
    });
}

// Навигация по шагам checkout
document.querySelectorAll('.next-step-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const nextStep = parseInt(btn.getAttribute('data-next'));
        goToStep(nextStep);
    });
});

document.querySelectorAll('.prev-step-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const prevStep = parseInt(btn.getAttribute('data-prev'));
        goToStep(prevStep);
    });
});

const confirmOrderBtn = document.querySelector('.confirm-order-btn');
if (confirmOrderBtn) {
    confirmOrderBtn.addEventListener('click', () => {
        goToStep(3);
    });
}

function goToStep(stepNumber) {
    document.querySelectorAll('.checkout-step').forEach(step => {
        step.classList.remove('active');
    });

    const targetStep = document.querySelector(`.checkout-step[data-step="${stepNumber}"]`);
    if (targetStep) targetStep.classList.add('active');

    document.querySelectorAll('.step').forEach(indicator => {
        const num = parseInt(indicator.getAttribute('data-step'));
        indicator.classList.remove('active', 'completed');
        if (num === stepNumber) indicator.classList.add('active');
        if (num < stepNumber) indicator.classList.add('completed');
    });

    if (stepNumber === 2) updateSummary();
}

function updateSummary() {
    const summaryItems = document.getElementById('summaryItems');
    const summaryTotal = document.getElementById('summaryTotal');
    const summaryPromo = document.getElementById('summaryPromo');

    if (summaryItems) {
        summaryItems.innerHTML = cart.map(item =>
            `<div class="summary-item">
                <span>${item.name} x${item.quantity}</span>
                <span>${formatPrice(item.price * item.quantity)}</span>
            </div>`
        ).join('');
    }

    const totals = calculateTotal();
    if (summaryPromo) {
        summaryPromo.innerHTML = promoApplied
            ? `<div class="summary-discount"><span>Скидка 10% (LUXE10)</span><span>-${formatPrice(totals.original * 0.1)}</span></div>`
            : '';
    }
    if (summaryTotal) {
        summaryTotal.textContent = formatPrice(totals.discounted || totals.original);
    }
}

// Выбор способа доставки
document.querySelectorAll('.delivery-method').forEach(method => {
    method.addEventListener('click', () => {
        document.querySelectorAll('.delivery-method').forEach(m => m.classList.remove('selected'));
        method.classList.add('selected');
    });
});

// Выбор способа оплаты
document.querySelectorAll('.payment-method').forEach(method => {
    method.addEventListener('click', () => {
        document.querySelectorAll('.payment-method').forEach(m => m.classList.remove('selected'));
        method.classList.add('selected');
    });
});

// Обработчик кнопки "Вернуться в магазин"
if (returnToShopBtn) {
    returnToShopBtn.addEventListener('click', () => {
        closeCheckout();
        cart = [];
        promoApplied = false;
        promoInput.value = '';
        promoInput.disabled = false;
        promoApply.disabled = false;
        promoMessage.innerHTML = '';
        promoMessage.classList.remove('success', 'error');
        updateCartCount();
        renderCart();
    });
}

// Функция создания конфетти
function createConfetti(element) {
    const rect = element.getBoundingClientRect();
    const colors = ['#c9a96e', '#e8c98a', '#93c5fd', '#c4b5fd', '#6ee7b7', '#fca5a5', '#fde68a', '#f9a8d4'];
    const originX = rect.left + rect.width / 2;
    const originY = rect.top + rect.height / 2;
    const pieces = [];

    for (let i = 0; i < 70; i++) {
        const el = document.createElement('div');
        const size = 5 + Math.random() * 9;
        const isCircle = Math.random() > 0.45;
        const color = colors[Math.floor(Math.random() * colors.length)];

        // Случайный угол разлёта во все стороны
        const angle = Math.random() * Math.PI * 2;
        const speed = 3 + Math.random() * 9;

        el.style.cssText = `
            position: fixed;
            width: ${isCircle ? size : size * (1.5 + Math.random())}px;
            height: ${size}px;
            background: ${color};
            left: ${originX}px;
            top: ${originY}px;
            border-radius: ${isCircle ? '50%' : '2px'};
            pointer-events: none;
            z-index: 9999;
        `;
        document.body.appendChild(el);

        pieces.push({
            el,
            x: originX,
            y: originY,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - (2 + Math.random() * 4),
            gravity: 0.25 + Math.random() * 0.15,
            rotation: Math.random() * 360,
            rotationSpeed: (Math.random() - 0.5) * 12,
            opacity: 1,
            life: 0,
            maxLife: 55 + Math.random() * 35
        });
    }

    function animate() {
        let alive = false;
        pieces.forEach(p => {
            if (p.life >= p.maxLife) {
                p.el.style.display = 'none';
                return;
            }
            alive = true;
            p.x += p.vx;
            p.y += p.vy;
            p.vy += p.gravity;
            p.vx *= 0.98;
            p.rotation += p.rotationSpeed;
            p.life++;
            p.opacity = 1 - (p.life / p.maxLife);
            p.el.style.transform = `translate(${p.x - originX}px, ${p.y - originY}px) rotate(${p.rotation}deg)`;
            p.el.style.opacity = p.opacity;
        });

        if (alive) {
            requestAnimationFrame(animate);
        } else {
            pieces.forEach(p => p.el.remove());
        }
    }

    requestAnimationFrame(animate);
}

// Параллакс эффект для блобов
document.addEventListener('mousemove', (e) => {
    const blobs = document.querySelectorAll('.blob');
    const x = e.clientX / window.innerWidth;
    const y = e.clientY / window.innerHeight;

    blobs.forEach((blob, index) => {
        const speed = (index + 1) * 20;
        const xOffset = (x - 0.5) * speed;
        const yOffset = (y - 0.5) * speed;
        blob.style.transform = `translate(${xOffset}px, ${yOffset}px)`;
    });
});

// Добавляем CSS для конфетти
const confettiStyle = document.createElement('style');
confettiStyle.textContent = `
    .confetti-piece {
        will-change: transform, opacity;
    }
    @keyframes confetti-burst {
        0% {
            transform: translate(0, 0) rotate(0deg) scale(1);
            opacity: 1;
        }
        70% {
            opacity: 1;
        }
        100% {
            transform: translate(var(--vx), calc(var(--vy) + 250px)) rotate(var(--rotation)) scale(0.3);
            opacity: 0;
        }
    }
`;
document.head.appendChild(confettiStyle);

// ===== ТЁМНАЯ ТЕМА =====
const themeToggle = document.getElementById('themeToggle');
const themeIcon = themeToggle ? themeToggle.querySelector('.theme-icon') : null;

// Восстановить тему из localStorage
const savedTheme = localStorage.getItem('luxecare-theme') || 'light';
if (savedTheme === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
    if (themeIcon) themeIcon.textContent = '☀️';
}

if (themeToggle) {
    themeToggle.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme');
        const next = current === 'dark' ? 'light' : 'dark';
        
        document.documentElement.setAttribute('data-theme', next);
        localStorage.setItem('luxecare-theme', next);
        
        if (themeIcon) {
            themeIcon.textContent = next === 'dark' ? '☀️' : '🌙';
        }
        
        // Анимация кнопки
        themeToggle.style.transform = 'rotate(360deg) scale(1.2)';
        setTimeout(() => {
            themeToggle.style.transform = '';
        }, 400);
    });
}

// ===== АНИМАЦИЯ ИЗОБРАЖЕНИЙ ПРОДУКТОВ =====

// ===== ФИЛЬТРАЦИЯ ПРОДУКТОВ =====
function filterProducts(category) {
    const productCards = document.querySelectorAll('.product-card');
    
    productCards.forEach(card => {
        card.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
        card.style.opacity = '0';
        card.style.transform = 'scale(0.95)';
    });
    
    setTimeout(() => {
        productCards.forEach(card => {
            const cardCategory = card.querySelector('.product-category');
            const categoryText = cardCategory ? cardCategory.textContent.trim().toLowerCase() : '';
            
            const categoryMap = {
                'лицо': 'лицо',
                'тело': 'тело',
                'волосы': 'волосы'
            };
            
            if (category === 'all' || categoryText === categoryMap[category] || categoryText === category) {
                card.style.display = 'block';
                setTimeout(() => {
                    card.style.opacity = '1';
                    card.style.transform = 'scale(1)';
                }, 20);
            } else {
                card.style.display = 'none';
            }
        });
    }, 300);
}

// ===== КНОПКА В КОРЗИНУ НА КАРТОЧКЕ =====
// Кнопка В корзину на карточке — открывает popup
document.addEventListener('click', (e) => {
    const btn = e.target.closest('.card-add-to-cart');
    if (!btn) return;
    e.preventDefault();
    e.stopPropagation();
    const card = btn.closest('.product-card');
    if (!card) return;
    openProductPopup(card);
});

function initCardCartButtons() {} // заглушка

document.addEventListener('DOMContentLoaded', () => {
    // Инициализируем кнопки В корзину
    initCardCartButtons();

    // Фильтр по категориям
    const categoryButtons = document.querySelectorAll('.category-btn');
    categoryButtons.forEach(button => {
        button.addEventListener('click', () => {
            categoryButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            const category = button.getAttribute('data-category');
            filterProducts(category);
        });
    });

    // Анимация появления изображений продуктов
    const productImages = document.querySelectorAll('.product-image img');
    
    // Изначально делаем изображения прозрачными
    productImages.forEach(img => {
        img.style.opacity = '0';
        img.style.transform = 'scale(0.9)';
    });
    
    // Анимация появления при загрузке
    setTimeout(() => {
        productImages.forEach((img, index) => {
            setTimeout(() => {
                img.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
                img.style.opacity = '1';
                img.style.transform = 'scale(1)';
            }, index * 150); // Задержка между появлениями
        });
    }, 300);
    
    // Эффект параллакса при движении мыши
    productImages.forEach(img => {
        img.addEventListener('mousemove', (e) => {
            const rect = img.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            const deltaX = (x - centerX) / centerX;
            const deltaY = (y - centerY) / centerY;
            
            img.style.transform = `scale(1.05) perspective(1000px) rotateY(${deltaX * 5}deg) rotateX(${-deltaY * 5}deg)`;
        });
        
        img.addEventListener('mouseleave', () => {
            img.style.transform = 'scale(1)';
        });
    });
});

// ===== PAGE LOADER =====
// Сразу убираем pointer-events — лоадер не должен блокировать клики
(function() {
    const loader = document.getElementById('pageLoader');
    if (loader) {
        loader.style.pointerEvents = 'none';
    }
})();

function hideLoader() {
    const loader = document.getElementById('pageLoader');
    if (loader) {
        loader.style.pointerEvents = 'none';
        loader.classList.add('hidden');
        setTimeout(() => { loader.style.display = 'none'; }, 600);
    }
}

// Скрываем после загрузки
window.addEventListener('load', () => setTimeout(hideLoader, 200));
// Скрываем через 1.5 сек в любом случае
setTimeout(hideLoader, 1500);
// Скрываем при первом касании/клике если ещё не скрыт
document.addEventListener('touchstart', hideLoader, { once: true });
document.addEventListener('click', hideLoader, { once: true });

// ===== SCROLL PROGRESS BAR =====
const scrollProgress = document.getElementById('scrollProgress');
const scrollTopBtn = document.getElementById('scrollTopBtn');

window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;

    if (scrollProgress) {
        scrollProgress.style.width = progress + '%';
    }

    // Кнопка "наверх" появляется после 400px скролла
    if (scrollTopBtn) {
        if (scrollTop > 400) {
            scrollTopBtn.classList.add('visible');
        } else {
            scrollTopBtn.classList.remove('visible');
        }
    }
});

// ===== SCROLL TO TOP =====
if (scrollTopBtn) {
    scrollTopBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}
