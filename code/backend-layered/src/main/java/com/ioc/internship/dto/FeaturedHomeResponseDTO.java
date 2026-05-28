package com.ioc.internship.dto;

import java.util.List;

public class FeaturedHomeResponseDTO {
    private HomeBannerDTO banner;
    private String flashSaleEndsAt;
    private List<CategoryDTO> categories;
    private List<ProductDTO> flashSale;
    private List<ProductDTO> hotDeals;
    private List<ProductDTO> wholesale;
    private List<ProductDTO> products;
    private Integer totalProducts;

    public HomeBannerDTO getBanner() { return banner; }
    public void setBanner(HomeBannerDTO banner) { this.banner = banner; }

    public String getFlashSaleEndsAt() { return flashSaleEndsAt; }
    public void setFlashSaleEndsAt(String flashSaleEndsAt) { this.flashSaleEndsAt = flashSaleEndsAt; }

    public List<CategoryDTO> getCategories() { return categories; }
    public void setCategories(List<CategoryDTO> categories) { this.categories = categories; }

    public List<ProductDTO> getFlashSale() { return flashSale; }
    public void setFlashSale(List<ProductDTO> flashSale) { this.flashSale = flashSale; }

    public List<ProductDTO> getHotDeals() { return hotDeals; }
    public void setHotDeals(List<ProductDTO> hotDeals) { this.hotDeals = hotDeals; }

    public List<ProductDTO> getWholesale() { return wholesale; }
    public void setWholesale(List<ProductDTO> wholesale) { this.wholesale = wholesale; }

    public List<ProductDTO> getProducts() { return products; }
    public void setProducts(List<ProductDTO> products) { this.products = products; }

    public Integer getTotalProducts() { return totalProducts; }
    public void setTotalProducts(Integer totalProducts) { this.totalProducts = totalProducts; }
}
