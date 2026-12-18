class BaseOptimizer {
  solve() {
    throw new Error('solve() harus diimplementasikan oleh class turunan');
  }
}
module.exports = BaseOptimizer;
