export function getCodDeposit(total) {
  const normalizedTotal = Math.max(0, Math.round(Number(total) || 0));
  if (!normalizedTotal) return { depositAmount: 0, codAmountDue: 0 };
  let depositAmount = 200000;
  if (normalizedTotal > 15000000)
    depositAmount = Math.round(normalizedTotal * 0.1);
  else if (normalizedTotal >= 5000000)
    depositAmount = Math.round(normalizedTotal * 0.05);
  depositAmount = Math.min(normalizedTotal, depositAmount);
  return { depositAmount, codAmountDue: normalizedTotal - depositAmount };
}
