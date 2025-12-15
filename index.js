// საწყისი ცარიელი კალათა
let cart = [];

// API-სგან 4 პროდუქტის წამოღება
fetch("https://dummyjson.com/products?limit=4")
  .then((res) => res.json()) // JSON ფორმატში გადაყვანა
  .then((data) => {
    // map-ით თითოეული პროდუქტის გადააწყობა ჩვენს ფორმატზე
    cart = data.products.map((product) => ({
      id: product.id, // პროდუქტის უნიკალური ID
      title: product.title, // პროდუქტის დასახელება
      price: product.price, // პროდუქტის ფასი
      quantity: 1, // საწყისი რაოდენობა (1)
      thumbnail: product.thumbnail, // პროდუქტის სურათი
    }));

    renderCart(); // კალათის რენდერი API მონაცემების შემოსვლის შემდეგ
  })
  .catch((err) => console.error(err)); // შეცდომის ჰენდლერი, თუ fetch ვერ დასრულდა

// HTML ელემენტების აღება
const cartList = document.getElementById("cartList"); // UL სადაც პროდუქტები გამოჩნდება
const uniqueCount = document.getElementById("uniqueCount"); // Summary-ში უნიკალური პროდუქტების რაოდენობა
const totalQuantity = document.getElementById("totalQuantity"); // Summary-ში საერთო რაოდენობა
const totalPrice = document.getElementById("totalPrice"); // Summary-ში ჯამური ფასი
const searchInput = document.getElementById("searchInput"); // Search input
const refreshBtn = document.getElementById("refreshBtn"); // Refresh button

// ფუნქცია კალათის რენდერისთვის
function renderCart(filteredCart = cart) {
  // filteredCart - search-ის შემთხვევაში ფილტრირებული პროდუქტები
  cartList.innerHTML = ""; // UL-ის შიგთავსის გასუფთავება, რომ არ დაემატოს ძველი ელემენტები

  filteredCart.forEach((product) => {
    // თითოეული პროდუქტის გამოტანა
    const li = document.createElement("li"); // LI ელემენტის შექმნა
    li.className = "cart-item"; // CSS კლასის დამატება

    // LI შიგთავსი: სურათი, დეტალები, quantity control, delete, total
    li.innerHTML = `
      <img src="${product.thumbnail}" alt="${product.title}">
      <div class="cart-item-details">
        <h3>${product.title}</h3>
        <p>Price: $${product.price.toFixed(2)}</p>
        <div class="quantity-controls">
          <button class="decrease">-</button>
          <span class="quantity">${product.quantity}</span>
          <button class="increase">+</button>
          <button class="delete-btn">x</button>
        </div>
        <p>Total: $<span class="total">${(
          product.price * product.quantity
        ).toFixed(2)}</span></p>
      </div>
    `;

    // ელემენტების აღება ფუნქციური ღილაკებისთვის
    const increaseBtn = li.querySelector(".increase"); // + quantity
    const decreaseBtn = li.querySelector(".decrease"); // - quantity
    const deleteBtn = li.querySelector(".delete-btn"); // x ღილაკი
    const quantitySpan = li.querySelector(".quantity"); // quantity span
    const totalSpan = li.querySelector(".total"); // total ფასი span

    // + ღილაკი
    increaseBtn.addEventListener("click", () => {
      product.quantity += 1; // პროდუქტის რაოდენობის გაზრდა
      quantitySpan.textContent = product.quantity; // quantity UI-ში განახლება
      totalSpan.textContent = (product.price * product.quantity).toFixed(2); // total UI-ში განახლება
      updateSummary(); // Summary განახლება
    });

    // - ღილაკი
    decreaseBtn.addEventListener("click", () => {
      if (product.quantity > 1) {
        // თუ რაოდენობა > 1, მხოლოდ შემცირება
        product.quantity -= 1;
        quantitySpan.textContent = product.quantity;
        totalSpan.textContent = (product.price * product.quantity).toFixed(2);
      } else {
        // თუ რაოდენობა 1 არის, პროდუქტი წაიშალოს
        cart = cart.filter((p) => p.id !== product.id); // კალათიდან წაშლა
        li.remove(); // LI ელემენტის წაშლა DOM-დან
      }
      updateSummary(); // Summary განახლება
    });

    // X ღილაკი (წაშლა)
    deleteBtn.addEventListener("click", () => {
      cart = cart.filter((p) => p.id !== product.id); // კალათიდან წაშლა
      li.remove(); // LI DOM-დან წაშლა
      updateSummary(); // Summary განახლება
    });

    cartList.appendChild(li); // LI-ს დამატება UL-ში
  });

  updateSummary(); // Summary განახლება ყველა LI-ის რენდერის შემდეგ
}

// Summary განახლების ფუნქცია
function updateSummary() {
  uniqueCount.textContent = cart.length; // უნიკალური პროდუქტების რაოდენობა
  const totalQty = cart.reduce((acc, p) => acc + p.quantity, 0); // საერთო რაოდენობა
  const totalPrc = cart.reduce((acc, p) => acc + p.price * p.quantity, 0); // ჯამური ფასი
  totalQuantity.textContent = totalQty;
  totalPrice.textContent = totalPrc.toFixed(2);
}

// Search ფუნქცია
searchInput.addEventListener("input", (e) => {
  const searchTerm = e.target.value.toLowerCase(); // პატარა ასოებად გადაკეთება
  const filteredCart = cart.filter((p) =>
    p.title.toLowerCase().includes(searchTerm)
  ); // ფილტრი
  renderCart(filteredCart); // Cart-ის გადატანა ფილტრირებული პროდუქტებით
});

// Refresh ღილაკი
refreshBtn.addEventListener("click", () => location.reload()); // გვერდის გადატვირთვა

// საწყისი render call
renderCart(); // კალათის საწყისი რენდერი
