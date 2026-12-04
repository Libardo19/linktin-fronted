export function validarRegistro({ email, password, confirmPwd, terms }) {
  if (!email || !password) return 'Completa todos los campos obligatorios.';
  if (password !== confirmPwd) return 'Las contraseñas no coinciden.';
  if (!terms) return 'Debes aceptar los términos y condiciones.';
  return '';
}
