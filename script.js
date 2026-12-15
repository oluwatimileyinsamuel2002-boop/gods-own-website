// CHEF T SUPABASE CONNECTION
const CHEF_T_SUPABASE_URL= "https://zjpdaykftzsfvwkddjuh.supabase.co"
const CHEF_T_SUPABASE_KEY = "sb_publishable_RAjNk_TBcV3GkjXTF-IkjQ_YnKsYV7T";

const chefTSupabase = window.supabase.createClient(
    CHEF_T_SUPABASE_URL,
    CHEF_T_SUPABASE_KEY
);
// CHEF T WEBSITE

// CHANGE THIS TO YOUR REAL WHATSAPP NUMBER
// Use country code 234 without the + sign.
const WHATSAPP_NUMBER = "2349071257721";
const CALL_NUMBER = "2349068540238";

// WEBSITE PRODUCTS
// WEBSITE PRODUCTS
const products = [
  {
    id: 1,
    name: "Chocolate Cake",
    category: "cakes",
    price: 15000,
    description: "Rich and delicious chocolate cake.",
    image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=700"
  },
  {
    id: 2,
    name: "Birthday Cake",
    category: "cakes",
    price: 20000,
    description: "Beautiful cake for special celebrations.",
    image: "https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?w=700"
  },
  {
    id: 3,
    name: "Red Velvet Cake",
    category: "cakes",
    price: 18000,
    description: "Soft red velvet with creamy frosting.",
    image: "https://images.unsplash.com/photo-1586788680434-30d324b2d46f?w=700"
  },
  {
    id: 4,
    name: "Cupcakes",
    category: "cakes",
    price: 3000,
    description: "Soft cupcakes with delicious toppings.",
    image: "https://images.unsplash.com/photo-1486427944299-d1955d23e34d?w=700"
  },
  {
    id: 5,
    name: "Fresh Croissants",
    category: "pastries",
    price: 2500,
    description: "Golden, buttery and freshly baked.",
    image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=700"
  },
  {
    id: 6,
    name: "Doughnuts",
    category: "pastries",
    price: 1500,
    description: "Sweet and fluffy doughnuts.",
    image: "https://images.unsplash.com/photo-1551024601-bec78aea704b?w=700"
  },
  {
    id: 7,
    name: "Cookies",
    category: "pastries",
    price: 2000,
    description: "Crunchy and tasty homemade cookies.",
    image: "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=700"
  },
  {
    id: 8,
    name: "Meat Pie",
    category: "pastries",
    price: 1500,
    description: "Freshly baked savoury meat pie.",
    image: "https://images.unsplash.com/photo-1608198093002-ad4e005484f5?w=700"
  },
  {
    id: 9,
    name: "Sausage Roll",
    category: "pastries",
    price: 1200,
    description: "Delicious sausage wrapped in pastry.",
    image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=700"
  }
];

// CART DATA
let cart = JSON.parse(localStorage.getItem("chefTCart") || "[]");

// FORMAT PRICE IN NAIRA
function formatPrice(amount) {
  return "₦" + amount.toLocaleString("en-NG");
}

// DISPLAY PRODUCTS
async function displayProducts(category = "all") {
    const productList = document.getElementById("product-list");

    if (!productList) return;

    productList.innerHTML = "<p>Loading products...</p>";

    const { data, error } = await chefTSupabase
        .from("products")
        .select("*")
        .order("id", { ascending: true });

    if (error) {
        console.error("Error loading products:", error);
        productList.innerHTML = "<p>Could not load products. Please try again.</p>";
        return;
    }

    // Convert Supabase product fields to the format used by the website
    products.splice(0, products.length, ...(data || [])
        .filter(item => item.is_available !== false)
        .map(item => ({
            id: item.id,
            name: item.product_name,
            category: item.category,
            price: Number(item.price),
            description: item.description || "",
            image: item.image_url || ""
        }))
    );

    const filteredProducts = category === "all"
        ? products
        : products.filter(product =>
            String(product.category).toLowerCase() === category.toLowerCase()
        );

    if (filteredProducts.length === 0) {
        productList.innerHTML = "<p>No products available in this category yet.</p>";
        return;
    }

    productList.innerHTML = filteredProducts.map(product => `
        <div class="product-card">
            <img src="${product.image}" alt="${product.name}" loading="lazy">
            <div class="product-info">
                <h3>${product.name}</h3>
                <p>${product.description}</p>
                <div class="product-price">${formatPrice(product.price)}</div>
                <button class="add-button" onclick="addToCart(${product.id})">
                    Add to Cart
                </button>
            </div>
        </div>
    `).join("");
}

// FILTER PRODUCTS
function filterProducts(category, button) {
  displayProducts(category);

  document.querySelectorAll(".filter").forEach(btn => {
    btn.classList.remove("active");
  });

  button.classList.add("active");
}

// ADD PRODUCT TO CART
function addToCart(id) {
  const product = products.find(item => item.id === id);

  if (!product) return;

  const existingItem = cart.find(item => item.id === id);

  if (existingItem) {
    existingItem.quantity++;
  } else {
    cart.push({
      ...product,
      quantity: 1
    });
  }

  saveCart();
  alert(product.name + " added to your cart!");
}

// SAVE CART
function saveCart() {
  localStorage.setItem("chefTCart", JSON.stringify(cart));
  updateCart();
}

// UPDATE CART DISPLAY
async function updateCart() {
    const cartItems = document.getElementById("cart-items");

  document.getElementById("cart-count").textContent =
    cart.reduce((total, item) => total + item.quantity, 0);

  if (cart.length === 0) {
    cartItems.innerHTML = '<p class="empty-cart">Your cart is empty.</p>';
  } else {
    cartItems.innerHTML = cart.map(item => `
      <div class="cart-item">
        <div>
          <strong>${item.name}</strong><br>
          <small>${formatPrice(item.price)} each</small>
          <div class="quantity-controls">
            <button onclick="changeQuantity(${item.id}, -1)">−</button>
            <span>${item.quantity}</span>
            <button onclick="changeQuantity(${item.id}, 1)">+</button>
          </div>
          <button class="remove-button" onclick="removeItem(${item.id})">
            Remove
          </button>
        </div>
        <strong>${formatPrice(item.price * item.quantity)}</strong>
      </div>
    `).join("");
  }

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity, 0
  );
  document.getElementById("cart-total").textContent = formatPrice(total);

}

// CHANGE QUANTITY
function changeQuantity(id, amount) {
  const item = cart.find(product => product.id === id);

  if (!item) return;

  item.quantity += amount;

  if (item.quantity <= 0) {
    cart = cart.filter(product => product.id !== id);
  }

  saveCart();
}

// REMOVE PRODUCT
function removeItem(id) {
  cart = cart.filter(item => item.id !== id);
  saveCart();
}

// OPEN AND CLOSE CART
function toggleCart() {
  document.getElementById("cart-overlay").classList.toggle("show");
}

function closeCart(event) {
  if (event.target.id === "cart-overlay") {
    toggleCart();
  }
}

// MOBILE NAVIGATION
function toggleMenu() {
  document.getElementById("navbar").classList.toggle("open");
}

document.querySelectorAll("#navbar a").forEach(link => {
  link.addEventListener("click", () => {
    document.getElementById("navbar").classList.remove("open");
  });
});


 // WHATSAPP CHECKOUT

function checkout() {
    if (cart.length === 0) {
        alert("Your cart is empty. Please add products first.");
        return;
    }

    if (!/^234\d{10}$/.test(WHATSAPP_NUMBER)) {
        alert("Please check your WhatsApp number in script.js.");
        return;
    }

    const form = document.getElementById("checkout-form");
    form.style.display = "block";

    form.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
}


// SEND CUSTOMER ORDER TO WHATSAPP

async function sendOrderToWhatsApp() {
    const name = document.getElementById("customer-name").value.trim();
    const phone = document.getElementById("customer-phone").value.trim();
    const address = document.getElementById("customer-address").value.trim();
    const note = document.getElementById("customer-note").value.trim();

    if (!name || !phone || !address) {
        alert("Please fill in your name, phone number and delivery address.");
        return;
    }

    if (cart.length === 0) {
        alert("Your shopping cart is empty.");
        return;
    }

    // Open WhatsApp window early
    const whatsappWindow = window.open("about:blank", "_blank");

    const orderItems = cart.map(item => ({
        name: item.name,
        price: Number(item.price),
        quantity: Number(item.quantity)
    }));

    const total = cart.reduce(
        (sum, item) => sum + Number(item.price) * Number(item.quantity),
        0
    );

    // Save order to Supabase
    const { error: saveError } = await chefTSupabase
        .from("orders")
        .insert([{
            customer_name: name,
            customer_phone: phone,
            delivery_address: address,
            items: orderItems,
            total_amount: total,
            status: "Pending"
        }]);

    if (saveError) {
        if (whatsappWindow) whatsappWindow.close();
        alert("Order could not be saved: " + saveError.message);
        return;
    }

    // Prepare WhatsApp message
    let message = "Hello CHEF T! I want to place an order:\n\n";

    message += "CUSTOMER DETAILS\n";
    message += "Name: " + name + "\n";
    message += "Phone: " + phone + "\n";
    message += "Delivery Address: " + address + "\n";

    if (note) {
        message += "Additional Instructions: " + note + "\n";
    }

    message += "\nORDER DETAILS\n";

    cart.forEach(item => {
        message += `${item.name} x ${item.quantity} = ${formatPrice(item.price * item.quantity)}\n`;
    });

    message += "\nTOTAL: " + formatPrice(total);
    message += "\n\nPlease confirm my order. Thank you!";

    const whatsappLink =
        "https://wa.me/" + WHATSAPP_NUMBER +
        "?text=" + encodeURIComponent(message);

    if (whatsappWindow) {
        whatsappWindow.location.href = whatsappLink;
    } else {
        window.location.href = whatsappLink;
    }
}


// CONTACT WHATSAPP

// FOOTER YEAR
document.getElementById("year").textContent =
  new Date().getFullYear();
// LOAD BUSINESS LOCATION FROM SUPABASE
async function loadWebsiteSettings() {
    const { data, error } = await chefTSupabase
        .from("website_settings")
        .select("business_location")
        .eq("id", 1)
        .single();

    if (error) {
        console.error("Error loading location:", error);
        return;
    }

    const locationElement = document.getElementById("business-location");

    if (locationElement && data) {
        locationElement.textContent = data.business_location;
    }
}
// START WEBSITE
loadWebsiteSettings();
displayProducts();
updateCart();
