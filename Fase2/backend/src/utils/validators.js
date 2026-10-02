// Validar contraseña: mín 8 caracteres, 1 mayúscula, 1 minúscula, 1 número
const isValidPassword = (password) => {
  const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
  return regex.test(password);
};

// Validar correo institucional / formato estándar
const isValidEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
};

// Validar teléfono (ej: 8 dígitos)
const isValidPhone = (phone) => {
  if (!phone) return true; // Es opcional
  const regex = /^[0-9]{8,15}$/;
  return regex.test(phone);
};

module.exports = {
  isValidPassword,
  isValidEmail,
  isValidPhone
};