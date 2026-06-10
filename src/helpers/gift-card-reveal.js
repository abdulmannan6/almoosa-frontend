export function getCardsFromViewResponse(data) {
  if (!data) {
    return [];
  }
  if (Array.isArray(data)) {
    return data;
  }
  if (Array.isArray(data.cards)) {
    return data.cards;
  }
  if (data.data) {
    return getCardsFromViewResponse(data.data);
  }
  return [];
}

export function extractRevealedCardNumber(data, serialNumber) {
  const cards = getCardsFromViewResponse(data);
  const matchedCard = cards.find((card) => {
    const cardSerial = card.SERIAL_NUMBER || card.serial_number || card.serialNumber;
    return cardSerial === serialNumber;
  }) || cards[0];

  if (!matchedCard) {
    return '';
  }

  return (
    matchedCard.CARD_NUMBER
    || matchedCard.card_number
    || matchedCard.cardNumber
    || ''
  );
}

export function isMaskedCardNumber(cardNumber) {
  if (!cardNumber) {
    return true;
  }

  const normalized = String(cardNumber);
  return normalized.includes('*') || normalized.startsWith('***');
}
