import { validarRegistro } from '../../src/utils/registro';

const valido = { email: 'ana@linktin.test', password: 'Clave12345', confirmPwd: 'Clave12345', terms: true };

test('acepta una inscripción completa con confirmación y términos', () => {
  expect(validarRegistro(valido)).toBe('');
});

test.each([
  [{ email: '' }, 'Completa todos los campos obligatorios.'],
  [{ password: '' }, 'Completa todos los campos obligatorios.'],
  [{ confirmPwd: 'Otra12345' }, 'Las contraseñas no coinciden.'],
  [{ terms: false }, 'Debes aceptar los términos y condiciones.'],
])('rechaza el formulario si %j', (cambios, mensaje) => {
  expect(validarRegistro({ ...valido, ...cambios })).toBe(mensaje);
});
