import * as yup from 'yup';

// Phone number regex for 10-digit Indian numbers starting with 6-9
const indianPhoneRegex = /^[6-9]\d{9}$/;

/**
 * Yup schema for user login
 */
export const loginSchema = yup.object().shape({
  phone: yup
    .string()
    .trim()
    .required('Mobile number is required')
    .matches(indianPhoneRegex, 'Enter a valid 10-digit mobile number (e.g. 9876543210)'),
  password: yup
    .string()
    .required('Password is required')
    .min(6, 'Password must be at least 6 characters')
    .matches(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .matches(/[a-z]/, 'Password must contain at least one lowercase letter')
    .matches(/[0-9]/, 'Password must contain at least one number')
    .matches(/[^A-Za-z0-9]/, 'Password must contain at least one special character'),
});

/**
 * Yup schema for user registration
 */
export const registerSchema = yup.object().shape({
  name: yup
    .string()
    .trim()
    .max(100, 'Name must not exceed 100 characters')
    .nullable()
    .transform((curr, orig) => (orig === '' ? null : curr)),
  phone: yup
    .string()
    .trim()
    .required('Mobile number is required')
    .matches(indianPhoneRegex, 'Enter a valid 10-digit mobile number (e.g. 9876543210)'),
  email: yup
    .string()
    .trim()
    .email('Please enter a valid email address')
    .max(100, 'Email must not exceed 100 characters')
    .nullable()
    .transform((curr, orig) => (orig === '' ? null : curr)),
  password: yup
    .string()
    .required('Password is required')
    .min(6, 'Password must be at least 6 characters'),
  confirmPassword: yup
    .string()
    .required('Please confirm your password')
    .oneOf([yup.ref('password')], 'Passwords do not match'),
});

/**
 * Helper to validate form data against a Yup schema
 * @param {yup.ObjectSchema} schema
 * @param {Object} data
 * @returns {Promise<{ isValid: boolean, errors: Record<string, string> }>}
 */
export async function validateWithYup(schema, data) {
  try {
    await schema.validate(data, { abortEarly: false });
    return { isValid: true, errors: {} };
  } catch (err) {
    if (err instanceof yup.ValidationError) {
      const errors = {};
      err.inner.forEach((item) => {
        if (item.path && !errors[item.path]) {
          errors[item.path] = item.message;
        }
      });
      return { isValid: false, errors };
    }
    return { isValid: false, errors: { _general: err.message } };
  }
}
