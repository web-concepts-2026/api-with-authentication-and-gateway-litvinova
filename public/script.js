const productsList = document.querySelector('#products');
const status = document.querySelector('#status');
const previousButton = document.querySelector('#pagination button:first-child');
const nextButton = document.querySelector('#pagination button:last-child');
const pageInfo = document.querySelector('.page-info');
const loginForm = document.querySelector('#login-form');
const loginError = document.querySelector('#login-error');
const appView = document.querySelector('#app-view');
const userName = document.querySelector('#user-name');
const logoutButton = document.querySelector('#logout-btn');
let currentPage = 1;
let totalPages = 1;

function getLoginFromToken(token) {
  try {
    const payload = token.split('.')[1];
    const json = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
    return JSON.parse(json).login;
  } catch (error) {
    return null;
  }
}

function logout() {
  localStorage.removeItem('token');
  location.reload();
}

async function loadProducts(page) {
  status.innerText = 'Loading products...';
  previousButton.disabled = true;
  nextButton.disabled = true;

  try {
    const response = await fetch(`/api/products?page=${page}&limit=10`, {
      headers: { Authorization: 'Bearer ' + localStorage.getItem('token') },
    });

    if (response.status === 401) {
      logout();
      return;
    }
    if (!response.ok) {
      throw new Error('Could not load products');
    }
    const responseData = await response.json();
    const products = responseData.data;
    const pagination = responseData.pagination;

    currentPage = pagination.page;
    totalPages = pagination.totalPages;
    productsList.replaceChildren();
    status.innerText = '';

    products.forEach(function (product) {
      const card = document.createElement('article');
      card.setAttribute('class', 'product');

      if (product.is_featured) {
        card.classList.add('featured');
      }
      if (product.stock_quantity === 0) {
        card.classList.add('out-of-stock');
      }

      const imageBox = document.createElement('div');
      imageBox.setAttribute('class', 'product-image');

      if (product.is_featured) {
        const tag = document.createElement('span');
        tag.setAttribute('class', 'tag');
        tag.innerText = 'Featured';
        imageBox.appendChild(tag);
      }

      if (product.sale_price !== null) {
        const discount = Math.round((product.price - product.sale_price) / product.price * 100);
        const tag = document.createElement('span');
        tag.setAttribute('class', 'tag tag-sale');
        tag.innerText = '-' + discount + '%';
        imageBox.appendChild(tag);
      }

      if (product.stock_quantity === 0) {
        const tag = document.createElement('span');
        tag.setAttribute('class', 'tag tag-muted');
        tag.innerText = 'Sold-out';
        imageBox.appendChild(tag);
      }

      
      const body = document.createElement('div');
      body.setAttribute('class', 'product-body');

      const title = document.createElement('h2');
      title.setAttribute('class', 'product-title');
      title.innerText = product.name;

      const description = document.createElement('p');
      description.setAttribute('class', 'product-desc');
      description.innerText = product.description;

      let stockText = 'Out of stock';
      if (product.stock_quantity > 0) {
        stockText = 'In stock: ' + product.stock_quantity;
      }

      const meta = document.createElement('p');
      meta.setAttribute('class', 'product-meta');
      meta.innerText = `★ ${product.rating_average} (${product.rating_count}) · ${stockText}`;

      const footer = document.createElement('div');
      footer.setAttribute('class', 'product-footer');

      const price = document.createElement('p');
      price.setAttribute('class', 'price');

      if (product.sale_price !== null) {
        const oldPrice = document.createElement('span');
        oldPrice.setAttribute('class', 'old-price');
        oldPrice.innerText = '$' + product.price.toFixed(2);

        const salePrice = document.createElement('span');
        salePrice.setAttribute('class', 'sale');
        salePrice.innerText = '$' + product.sale_price.toFixed(2);

        price.appendChild(oldPrice);
        price.appendChild(salePrice);
      }
      else {
        price.innerText = '$' + product.price.toFixed(2);
      }

      const addButton = document.createElement('button');
      addButton.setAttribute('type', 'button');
      addButton.setAttribute('class', 'btn btn-primary btn-sm');
      addButton.innerText = 'Add to cart';
      addButton.disabled = product.stock_quantity === 0;

      footer.appendChild(price);
      footer.appendChild(addButton);
      body.appendChild(title);
      body.appendChild(description);
      body.appendChild(meta);
      body.appendChild(footer);

      card.appendChild(imageBox);
      card.appendChild(body);

      productsList.appendChild(card);
    });

    pageInfo.innerText = `Page ${currentPage} of ${totalPages}`;
    previousButton.disabled = currentPage === 1;
    nextButton.disabled = currentPage === totalPages;
  }

  catch (error) {
    productsList.replaceChildren();
    const message = document.createElement('p');
    message.setAttribute('class', 'status error');
    message.innerText = 'Unable to load products. Please try again later.';
    productsList.appendChild(message);

    status.innerText = '';
  }
}

previousButton.addEventListener('click', function () {
  loadProducts(currentPage - 1);
});
nextButton.addEventListener('click', function () {
  loadProducts(currentPage + 1);
});

loginForm.addEventListener('submit', async function (event) {
  event.preventDefault();
  loginError.innerText = '';

  const response = await fetch('/auth', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      login: document.querySelector('#login').value,
      password: document.querySelector('#password').value,
    }),
  });

  if (!response.ok) {
    loginError.innerText = 'Wrong login or password';
    return;
  }

  const data = await response.json();
  localStorage.setItem('token', data.token);
  location.reload();
});

logoutButton.addEventListener('click', function () {
  logout();
});

const token = localStorage.getItem('token');
const login = token ? getLoginFromToken(token) : null;

if (login) {
  userName.innerText = login;
  appView.hidden = false;
  loadProducts(1);
} else {
  localStorage.removeItem('token');
  loginForm.hidden = false;
}



