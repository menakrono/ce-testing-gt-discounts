// @ts-check
import {DiscountApplicationStrategy} from '../generated/api';

/**
* @typedef {import("../generated/api").RunInput} RunInput
* @typedef {import("../generated/api").FunctionRunResult} FunctionRunResult
* @typedef {import("../generated/api").Target} Target
* @typedef {import("../generated/api").ProductVariant} ProductVariant
* @typedef {import("../generated/api").TargetType} TargetType
*/

/**
* @type {FunctionRunResult}
*/
const EMPTY_DISCOUNT = {
  discountApplicationStrategy: DiscountApplicationStrategy.First,
  discounts: [],
};

/**
* @param {RunInput} input
* @returns {FunctionRunResult}
*/
export function run(input) {
  let discounts = [];

  const configuration = JSON.parse(
    input?.discountNode?.metafield?.value ?? '{}',
  );

  if (!configuration.statusForTotalOrder || !configuration.percentageForTotal || !configuration.minimumAmountForTotal || !configuration.messageForTotalOrder) {
    throw new Error('Configuration missing!');
    return EMPTY_DISCOUNT;
  }

  if(configuration.statusForTotalOrder){
    discounts.push(
      {
        value: {
          percentage: {
            value: configuration.percentageForTotal,
          },
        },
        conditions: [
          {
            orderMinimumSubtotal: {
              targetType: 'ORDER_SUBTOTAL',
              minimumAmount: configuration.minimumAmountForTotal,
              excludedVariantIds: [],
            },
          },
        ],
        targets: [
          {
            orderSubtotal: {
              excludedVariantIds: [],
            },
          },
        ],
        message: configuration.messageForTotalOrder
      }
    );
  }

  if(!discounts){
    throw new Error('Configuration missing!');
    return EMPTY_DISCOUNT;
  }
  

  return {
    discounts: discounts,
    discountApplicationStrategy: DiscountApplicationStrategy.First,
  };
};