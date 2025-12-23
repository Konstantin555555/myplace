const cartIcon=document.querySelector("#cart-icon");
const cart=document.querySelector(".cart");
const cartClose=document.querySelector("#cart-close");
cartIcon.addEventListener("click", ()=>cart.classList.add("active"));
cartClose.addEventListener("click", ()=>cart.classList.remove("active"));

const addCartButtons=document.querySelectorAll(".add-cart");
addCartButtons.forEach(button=>{
    button.addEventListener("click",event=>{
    const productBox=event.target.closest(".product-box");
addToCart(productBox);
});
});
const cartContent= document.querySelector(".cart-content");
const addToCart= productBox=>{
    const productImgSrc=productBox.querySelector("img").src;
    const productTitle=productBox.querySelector(".product-title").textContent;
    const productPrice=productBox.querySelector(".price").textContent;

//const cartItems= cartContent.querySelectorAll(".cart-product-title");
//for(let item of cartItems) {
//    if(item.textContent === productTitle){
//    alert ("This item is aready in the cart.")
//    return;
//  }}
    const cartBox= document.createElement("div");
cartBox.classList.add("cart-box");
cartBox.innerHTML= `
<img src="${productImgSrc}" alt="" class="cart-img">
            <div class="cart-detail">
            <h2 class="cart-product-title">${productTitle}</h2>
            <span class="cart-price">${productPrice}</span>
            <div class="cart-quantity">
            <button id="decrement">-</button>
            <span class="number">1</span>
            <button id="increment">+</button>
        </div>
    </div>
<svg class="cart-remove w-6 h-6 text-gray-800 dark:text-white" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
  <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="m15 9-6 6m0-6 6 6m6-3a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"/>
</svg>`;
cartContent.appendChild(cartBox);

cartBox.querySelector(".cart-remove").addEventListener("click", ()=>{
    cartBox.remove();
    updateCartCount(-1);
    updateTotalPrice();
});

cartBox.querySelector(".cart-quantity").addEventListener("click",event=>{
    const numberElement=cartBox.querySelector(".number");
     const decrementButton=cartBox.querySelector("#decrement");
let quantity = numberElement.textContent;
if(event.target.id==="decrement" && quantity >1){
    quantity--;
    if(quantity === 1){
        decrementButton.style.color="#999";
    }
}
else if (event.target.id==="increment"){
    quantity++;
    decrementButton.style.color="#333";
}
numberElement.textContent=quantity;
updateTotalPrice();
    });
updateCartCount(1);
    updateTotalPrice();
}; 
const updateTotalPrice = () => {
    const totalPriceElement= document.querySelector(".total-price");
    const cartBoxes= cartContent.querySelectorAll(".cart-box");
    let total=0;
    cartBoxes.forEach(cartBox => {
        const priceElement= cartBox.querySelector(".cart-price");
        const quantityElement= cartBox.querySelector(".number");
        const price = priceElement.textContent.replace("€","");
        const quantity= quantityElement.textContent;
        total += price * quantity;
    });
    totalPriceElement.textContent= `$${total}`;
};

let cartItemCount=0;
const updateCartCount = change => {
    const cartItemCountBadge = document.querySelector(".cart-item-count");
    cartItemCount += change;
    if (cartItemCount >= 1){
        cartItemCountBadge.style.visibility= "visible"; 
        cartItemCountBadge.textContent = cartItemCount;
    }
    else {
         cartItemCountBadge.style.visibility= "hidden"; 
        cartItemCountBadge.textContent = "";
    }
};
const buyNowButton= document.querySelector(".btn-buy");
buyNowButton.addEventListener("click", ()=>{
    const cartBoxes=cartContent.querySelectorAll(".cart-box");
    if (cartBoxes.length===0){
        alert("Your cart is empty. Please add items to your cart before buying");
        return;
    }
   cartBoxes.forEach(cartBox=>cartBox.remove());
    cartItemCount=0;
    updateCartCount(0);
    updateTotalPrice();
   alert("Thank you for your purchase!");

 })
// Replace with your Stripe publishable key
const stripe = Stripe("pk_live_51SgwiHFGlSoFL2OiElfY9eYupgaEYnH6WVKo62Z6tjGCcdQ9NSSXeZIalZWjnwebWL2rWsSos8oObos12PmnMsPp007ofvxsHq");
const totalElement = document.querySelector(".total-price");
const totalText = totalElement.textContent.replace("$", "").trim();
const amountInCents = Math.round(parseFloat(totalText) * 100);
const elements = stripe.elements();
const card = elements.create("card");
card.mount("#card-element");

const form = document.getElementById("payment-form");
const messageDiv = document.getElementById("message");

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  messageDiv.textContent = "Processing payment...";

  const { paymentMethod, error } = await stripe.createPaymentMethod({
    type: "card",
    card: card,
  });

  if (error) {
    messageDiv.textContent = error.message;
  } else {
    // Call Netlify function
    fetch("/.netlify/functions/charge", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        payment_method_id: paymentMethod.id,
         currency: "eur"
      })
    })
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        messageDiv.textContent = "Payment successful! ✅";
      } 
       else {
        messageDiv.textContent = "Payment failed: " + data.error;
       }
    })
    .then(async res => {
  const text = await res.text();
  const data = text ? JSON.parse(text) : {};
})
   .catch(err => {
     messageDiv.textContent = "Error: " + err;
   });
  

}
});
document.addEventListener("DOMContentLoaded", () => {

  const totalElement = document.querySelector(".total-price");
  const buyNowButton = document.querySelector(".btn-buy");
  const stripe = Stripe("pk_live_51SgwiHFGlSoFL2OiElfY9eYupgaEYnH6WVKo62Z6tjGCcdQ9NSSXeZIalZWjnwebWL2rWsSos8oObos12PmnMsPp007ofvxsHq");
  const elements = stripe.elements();
  const card = elements.create("card");
  card.mount("#card-element");

  buyNowButton.addEventListener("click", async () => {
    const totalText = totalElement.textContent.replace("$","").trim();
    const amountInCents = Math.round(parseFloat(totalText) * 100);

    const { paymentMethod, error } = await stripe.createPaymentMethod({
      type: "card",
      card,
    });

    if (error) {
      alert(error.message);
      return;
    }

    const res = await fetch("/.netlify/functions/charge", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        payment_method_id: paymentMethod.id,
        amount: amountInCents
      })
    });

    const text = await res.text();
    const data = text ? JSON.parse(text) : {};

    if (data.success) {
      alert("Payment successful ✅");
      // Clear cart if needed
    }
     else {
    alert("Payment failed: " + (data.error || "Unknown error"));
   }
  });

  // Your cart logic (add/remove items, update total) also goes here

});
