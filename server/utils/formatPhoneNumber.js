const formatPhoneNumber = (rawPhone) => {
  if (!rawPhone) return '';
  const pureDigits = String(rawPhone).replace(/\D/g, '');

  if (pureDigits.length === 10 && pureDigits.startsWith('0')) {
    return `+38${pureDigits}`;
  }
  if (pureDigits.length === 12 && pureDigits.startsWith('380')) {
    return `+${pureDigits}`;
  }
  return `+${pureDigits}`;
};

module.exports = formatPhoneNumber;
