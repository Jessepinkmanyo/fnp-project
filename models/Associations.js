const Customer = require("./Customer");
const Order = require("./Order");
const Product = require("./Product");

// Setup associations
Customer.hasMany(Order, { foreignKey: "customerShopifyId", sourceKey: "shopifyId" });
Order.belongsTo(Customer, { foreignKey: "customerShopifyId", targetKey: "shopifyId" });

module.exports = { Customer, Order, Product };
