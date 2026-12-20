
// HAMBURGER MENU

document.addEventListener("DOMContentLoaded", function () {

  // Find the hamburger button
  let menuBtn = document.getElementById("menu-btn");

  // Find the navigation links
  let navLinks = document.querySelector(".nav__links");

  // Check if both elements exist
  if (menuBtn && navLinks) {

    // Open and close the menu
    menuBtn.addEventListener("click", function () {

      navLinks.classList.toggle("is-open");

    });

    // Close menu when clicking outside
    document.addEventListener("click", function (event) {

      if (
        !navLinks.contains(event.target) &&
        !menuBtn.contains(event.target)
      ) {

        navLinks.classList.remove("is-open");

      }

    });

    // Close menu when clicking a link
    let links = navLinks.querySelectorAll("a");

    links.forEach(function (link) {

      link.addEventListener("click", function () {

        navLinks.classList.remove("is-open");

      });

    });

    // Close menu when screen becomes larger
    window.addEventListener("resize", function () {

      if (window.innerWidth > 768) {

        navLinks.classList.remove("is-open");

      }

    });

  }

});


// =====================================================================
//  HOW THIS PAGE WORKS
//  There are 4 "screens" in index.html. Only one is visible at a time:
//     home  ->  product  ->  (bag drawer)  ->  checkout  ->  done
//  Clicking the arrow on a cake opens the product screen for that cake.
// =====================================================================


// Information about the cakes 
const cakes = {
  golden: {
    name: "Golden Hour", category: "Celebration", price: 800,
    desc: "Vanilla bean sponge, vanilla silk buttercream and fresh florals for a soft, glowing celebration.",
    flavours: ["Vanilla", "Red Velvet", "Chocolate , Lemon Blue Berry"],
    image: "images/goldenHourCake.jpeg", color: "linear-gradient(160deg, #c9a98a, #f1e6d6 55%, #8d6f55)"
  },
  midnight: {
    name: "Midnight Muse", category: "Celebration", price: 1100,
    desc: "Dark cocoa sponge, rich chocolate mousse and a berry finish. Made for big moments.",
    flavours: ["Vanilla", "Red Velvet", "Chocolate , Lemon Blue Berry"],
    image: "images/characterCake.jpeg", color: "linear-gradient(160deg, #d9d2c6, #5a3326 60%, #2a1710)"
  },
  velvet: {
    name: "Velvet Cloud", category: "Everyday", price: 1100,
    desc: "Four tender red velvet layers, a balanced cream cheese frosting and a plush crumb that makes an ordinary afternoon feel wonderfully considered.",
    flavours: ["Vanilla", "Red Velvet", "Chocolate , Lemon Blue Berry"],
    image: "images/velvetCloud.jpeg", color: "linear-gradient(160deg, #6e1f27, #f1e6d6 55%, #7a2b33)"
  },
  petite: {
    name: "Petite Poetry", category: "Cupcakes", price: 460,
    desc: "Twelve vanilla cupcakes with hand-piped frosting and gold details.",
    flavours: ["Vanilla", "Red Velvet", "Chocolate , Lemon Blue Berry"],
    image: "images/cupcakesPetite.jpeg", color: "linear-gradient(160deg, #e8c9c1, #f7ecdf 55%, #d9a79e)"
  }
};

// The 2 sizes and how much extra each one costs
const sizes = [
  
  { label: "8 inch , 4 layers · serves 14–18",  extra: 100 },
  { label: "10 inch · 4 layers , serves 24–30", extra: 100 }
];

// 2. THE THINGS WE REMEMBER WHILE THE PAGE IS OPEN

let currentCake = "velvet";   // which cake the product page is showing
let chosenFlavour = 0;        // index in the flavours list
let chosenSize = 1;           // index in the sizes list
let bag = [];                 // the shopping bag (a list of items)
let deliveryMode = "Collection";


// Short names for elements we use a lot
const $ = function (id) { return document.getElementById(id); };

// Turns 2160 into "R 2 160"
function money(n) {
  return "R " + n.toLocaleString("en-ZA").replace(/,/g, " ");
}


// 3. SWITCHING SCREENS

function showScreen(name) {
  ["home", "product", "checkout", "done"].forEach(function (s) {
    $("screen-" + s).hidden = (s !== name);   // hide all but one
  });
  window.scrollTo(0, 0);                      // jump to the top
}


// 4. FILTER BUTTONS (same as before)

const filterButtons = document.querySelectorAll(".filter");
const cards = document.querySelectorAll(".card");
const filterStatus = $("filter-status");

filterButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    filterButtons.forEach(function (b) { b.classList.remove("is-active"); });
    button.classList.add("is-active");

    const chosen = button.dataset.filter;
    let count = 0;

    cards.forEach(function (card) {
      const show = chosen === "all" || card.dataset.category === chosen;
      card.classList.toggle("is-hidden", !show);

      if (show) {
        count++;
        // restart the fade-in so the user sees the cards change
        card.classList.remove("fade-in");
        void card.offsetWidth;
        card.classList.add("fade-in");
      }
    });

    // tell the user what happened
    filterStatus.textContent = chosen === "all"
      ? "Showing all " + cards.length + " cakes"
      : "Showing " + count + " of " + cards.length + " cakes · " + button.textContent;

    // on phones, bring the buttons and results into view
    if (window.innerWidth <= 640) {
      $("filters").scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });
});




// 5. CLICKING THE ARROW (or the picture, or "Make it yours")

cards.forEach(function (card) {
  card.querySelectorAll(".card__image, .link").forEach(function (el) {
    el.addEventListener("click", function (event) {
      event.preventDefault();               // stop the link jumping
      openProduct(card.dataset.cake);       // open that cake's page
    });
  });
});

function openProduct(id) {
  currentCake = id;
  chosenFlavour = 0;
  chosenSize = 0;
  const cake = cakes[id];

  // Fill in the text
  $("p-category").textContent = cake.category;
  $("p-name").textContent = cake.name;
  $("p-desc").textContent = cake.desc;
  $("p-from").textContent = money(cake.price);

  // Fill in the picture (gradient first, photo on top if it exists)
  $("p-image").style.background = cake.color;
  $("p-image").querySelector("img")?.remove();
  const img = document.createElement("img");
  img.src = cake.image;
  img.alt = cake.name;
  img.onerror = function () { img.remove(); };
  $("p-image").prepend(img);

  drawFlavours();
  drawSizes();
  updatePrice();
  showScreen("product");
}

// Draw the flavour buttons
function drawFlavours() {
  const box = $("p-flavours");
  box.innerHTML = "";
  cakes[currentCake].flavours.forEach(function (name, i) {
    const b = document.createElement("button");
    b.className = "chip" + (i === chosenFlavour ? " is-active" : "");
    b.textContent = name;
    b.onclick = function () { chosenFlavour = i; drawFlavours(); };
    box.appendChild(b);
  });
}

// Draw the size rows
function drawSizes() {
  const box = $("p-sizes");
  box.innerHTML = "";
  sizes.forEach(function (size, i) {
    const b = document.createElement("button");
    b.className = "size" + (i === chosenSize ? " is-active" : "");
    const extra = size.extra ? "<small>+ " + money(size.extra) + "</small>" : "";
    b.innerHTML = "<span>" + size.label + extra + "</span>";
    b.onclick = function () { chosenSize = i; drawSizes(); updatePrice(); };
    box.appendChild(b);
  });
}

// "Your cake" price = base price + size extra
function itemPrice() {
  return cakes[currentCake].price + sizes[chosenSize].extra;
}
function updatePrice() {
  $("p-total").textContent = money(itemPrice());
}

$("back-home").onclick = function (e) { e.preventDefault(); showScreen("home"); };
$("brand").onclick = function (e) { e.preventDefault(); showScreen("home"); };



// 6. ADD TO BAG

$("add-to-bag").onclick = function () {
  const cake = cakes[currentCake];
  const size = sizes[chosenSize].label;
  const flavour = cake.flavours[chosenFlavour];

  // Is the exact same cake already in the bag? Then just add 1 more.
  const same = bag.find(function (item) {
    return item.id === currentCake && item.size === size && item.flavour === flavour;
  });

  if (same) {
    same.qty = same.qty + 1;
  } else {
    bag.push({ id: currentCake, size: size, flavour: flavour, unit: itemPrice(), qty: 1 });
  }

  drawBag();
  openBag();
};



// 7. THE BAG DRAWER

function openBag()  { $("drawer").classList.add("is-open");    $("overlay").classList.add("is-open"); }
function closeBag() { $("drawer").classList.remove("is-open"); $("overlay").classList.remove("is-open"); }

$("open-bag").onclick = openBag;
$("close-bag").onclick = closeBag;
$("overlay").onclick = closeBag;

function bagTotal() {
  return bag.reduce(function (sum, item) { return sum + item.unit * item.qty; }, 0);
}

function drawBag() {
  const box = $("drawer-items");
  box.innerHTML = "";

  if (bag.length === 0) {
    box.innerHTML = '<p class="empty">Your bag is empty.</p>';
  }

  bag.forEach(function (item, i) {
    const cake = cakes[item.id];
    const row = document.createElement("div");
    row.className = "line";
    row.innerHTML =
      '<div class="line__img" style="background:' + cake.color + '"><img src="' + cake.image + '" alt="" onerror="this.remove()"></div>' +
      '<div>' +
        '<div class="line__name">' + cake.name + '</div>' +
        '<div class="line__meta">' + item.size + '<br>' + item.flavour + '</div>' +
        '<div class="qty"><button data-act="minus">−</button><span>' + item.qty + '</span><button data-act="plus">+</button></div>' +
      '</div>' +
      '<div class="line__right"><button class="remove">Remove</button><span>' + money(item.unit * item.qty) + '</span></div>';

    // the − and + buttons
    row.querySelector('[data-act="minus"]').onclick = function () {
      item.qty = item.qty - 1;
      if (item.qty < 1) bag.splice(i, 1);   // 0 left? remove the item
      drawBag();
    };
    row.querySelector('[data-act="plus"]').onclick = function () {
      item.qty = item.qty + 1;
      drawBag();
    };
    row.querySelector(".remove").onclick = function () {
      bag.splice(i, 1);
      drawBag();
    };
    box.appendChild(row);
  });

  $("drawer-total").textContent = money(bagTotal());
  $("bag-count").textContent = bag.reduce(function (n, item) { return n + item.qty; }, 0);
  updateBadge();
}

// "Continue to order" goes to the checkout screen
$("continue").onclick = function () {
  if (bag.length === 0) return;
  closeBag();
  drawSummary();
  showScreen("checkout");
};


// ---------------------------------------------------------------
// 8. CHECKOUT
// ---------------------------------------------------------------
function drawSummary() {
  const box = $("summary-items");
  box.innerHTML = "";
  bag.forEach(function (item) {
    box.innerHTML +=
      '<div class="summary__row"><span>' + item.qty + '× ' + cakes[item.id].name +
      '<small>' + item.size + ' · ' + item.flavour + '</small></span>' +
      '<span>' + money(item.unit * item.qty) + '</span></div>';
  });
  $("summary-total").textContent = money(bagTotal());
}

// Collection / Delivery switch (delivery asks for an address)
document.querySelectorAll(".toggle__btn").forEach(function (btn) {
  btn.onclick = function () {
    document.querySelectorAll(".toggle__btn").forEach(function (b) { b.classList.remove("is-active"); });
    btn.classList.add("is-active");
    deliveryMode = btn.dataset.mode;

    const isDelivery = deliveryMode === "Delivery";
    $("address-box").hidden = !isDelivery;
    $("f-address").required = isDelivery;
  };
});

// "Prepare my order": the browser itself checks the required boxes
// and shows messages like "Please fill out this field".
$("order-form").addEventListener("submit", function (event) {
  event.preventDefault();

  // Build the WhatsApp message
  let msg = "Hi Masibiya Flour & Frost! I'd like to order:\n\n";
  bag.forEach(function (item) {
    msg += "• " + item.qty + "× " + cakes[item.id].name + " (" + item.size + ", " + item.flavour + ") – " + money(item.unit * item.qty) + "\n";
  });
  msg += "\nSubtotal: " + money(bagTotal());
  msg += "\nName: " + $("f-name").value;
  msg += "\nPhone: " + $("f-phone").value;
  if ($("f-email").value) msg += "\nEmail: " + $("f-email").value;
  msg += "\n" + deliveryMode + " date: " + $("f-date").value;
  if (deliveryMode === "Delivery") msg += "\nAddress: " + $("f-address").value;
  if ($("f-notes").value) msg += "\nNotes: " + $("f-notes").value;

  // WhatsApp number 
  const whatsappNumber = "27768317095";
  $("whatsapp").href = "https://wa.me/" + whatsappNumber + "?text=" + encodeURIComponent(msg);

  showScreen("done");
});

// ---------------------------------------------------------------
// 9. NAVIGATION BAR + HERO LINKS
// ---------------------------------------------------------------

// The bag badge is hidden while the bag is empty
function updateBadge() {
  $("bag-count").classList.toggle("is-empty", bag.length === 0);
}

// Links like "Our cakes", "Contact" and the "Find your cake" button:
// make sure we are on the home screen, then scroll smoothly to the section.
document.querySelectorAll("[data-go]").forEach(function (link) {
  link.addEventListener("click", function (event) {
    event.preventDefault();
    if ($("screen-home").hidden) showScreen("home");
    const target = document.getElementById(link.dataset.go);
    // wait a moment so the home screen is on the page first
    setTimeout(function () { target.scrollIntoView({ behavior: "smooth" }); }, 30);
  });
});

//  WhatsApp number
const siteWhatsApp = "https://wa.me/27768317095";

$("hero-whatsapp").href = siteWhatsApp;

// Start with an empty bag showing
drawBag();
updateBadge();

// Check if the customer selected a cake from another page
let url = new URLSearchParams(window.location.search);

// Get the cake name from the URL
let cakeName = url.get("cake");

// If a cake was selected, open its product page
if (cakeName && cakes[cakeName]) {
  openProduct(cakeName);
}


// ===== SCROLL REVEAL =====
const revealObserver = new IntersectionObserver(function (entries) {
  entries.forEach(function (entry) {
    if (entry.isIntersecting) {
      entry.target.classList.add("is-visible");
      revealObserver.unobserve(entry.target);   // animate only once
    }
  });
}, { threshold: 0.15 });                        // 15% of the element must be visible

document.querySelectorAll(".reveal").forEach(function (el) {
  revealObserver.observe(el);
});

// ====== SUBMIT BUTTON FOR CONTACT PAGE ====//
function submitForm(){
    const name = document.getElementById('name').value.trim();
    const contact = document.getElementById('contact').value.trim();
    const email = document.getElementById('email').value.trim();
    const textareaContact = document.getElementById('textareaContact').value.trim();

  if (name === '' || contact === '' || email === '' || textareaContact === '') {
    alert('Please fill in all fields before submitting the form.');
    return;
  }

  const message = 'Hi, my name is ' + name + '. My contact number is ' + contact + '. My email address is ' + email + '. I would like to order : ' + textareaContact;

    
    window.open('https://wa.me/27797777469?text=' + encodeURIComponent(message), '_blank');
}

