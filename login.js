function login() {
  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;
  const msg = document.getElementById("msg");

  const correctUsername = "admin";
  const correctPassword = "1234";

  if (username === correctUsername && password === correctPassword) {
    msg.style.color = "green";
    msg.innerText = "Login successful ✅";

    setTimeout(() => {
      window.location.href = "admin.html";
    }, 1000);

  } else {
    msg.style.color = "red";
    msg.innerText = "Invalid username or password ❌";
  }
}