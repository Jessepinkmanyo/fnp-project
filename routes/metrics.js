const express = require("express");
const { Customer, Order } = require("../models");
const { Op } = require("sequelize");

const router = express.Router();

/**
 * Summary Metrics
 */
router.get("/summary/:tenantId", async (req, res) => {
  const { tenantId } = req.params;
  try {
    const totalCustomers = await Customer.count({ where: { tenantId } });
    const totalOrders = await Order.count({ where: { tenantId } });
    const revenueResult = await Order.findAll({
      where: { tenantId },
      attributes: [[Order.sequelize.fn("SUM", Order.sequelize.col("totalPrice")), "totalRevenue"]],
      raw: true
    });
    const totalRevenue = revenueResult[0].totalRevenue || 0;

    res.json({ totalCustomers, totalOrders, totalRevenue });
  } catch (err) {
    console.error("❌ Error fetching summary:", err.message);
    res.status(500).json({ error: err.message });
  }
});

/**
 * Orders by Date (with optional date filtering)
 */
router.get("/orders-by-date/:tenantId", async (req, res) => {
  const { tenantId } = req.params;
  const { startDate, endDate } = req.query;

  try {
    const where = { tenantId };
    if (startDate && endDate) {
      where.orderDate = { [Op.between]: [new Date(startDate), new Date(endDate)] };
    }

    const orders = await Order.findAll({
      where,
      attributes: [
        [Order.sequelize.fn("DATE", Order.sequelize.col("orderDate")), "date"],
        [Order.sequelize.fn("SUM", Order.sequelize.col("totalPrice")), "revenue"],
        [Order.sequelize.fn("COUNT", Order.sequelize.col("id")), "orderCount"]
      ],
      group: ["date"],
      raw: true
    });

    res.json(orders);
  } catch (err) {
    console.error("❌ Error fetching orders by date:", err.message);
    res.status(500).json({ error: err.message });
  }
});

/**
 * Top Customers by Spend
 */
router.get("/top-customers/:tenantId", async (req, res) => {
  const { tenantId } = req.params;
  try {
    const orders = await Order.findAll({
      where: { tenantId },
      attributes: ["customerShopifyId", [Order.sequelize.fn("SUM", Order.sequelize.col("totalPrice")), "totalSpent"]],
      group: ["customerShopifyId"],
      order: [[Order.sequelize.literal("totalSpent"), "DESC"]],
      limit: 5,
      raw: true
    });

    const customerIds = orders.map(o => o.customerShopifyId).filter(Boolean);
    const customers = await Customer.findAll({
      where: { tenantId, shopifyId: { [Op.in]: customerIds } },
      raw: true
    });

    const result = orders.map(o => ({
      customer: customers.find(c => c.shopifyId === o.customerShopifyId),
      totalSpent: o.totalSpent
    }));

    res.json(result);
  } catch (err) {
    console.error("❌ Error fetching top customers:", err.message);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
