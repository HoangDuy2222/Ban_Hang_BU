package com.ioc.internship.dto;

import java.util.List;

public class ProductsPageResponseDTO {
    private List<ProductDTO> items;
    private Long total;
    private Integer page;
    private Integer pageSize;
    private Integer totalPages;

    public List<ProductDTO> getItems() { return items; }
    public void setItems(List<ProductDTO> items) { this.items = items; }

    public Long getTotal() { return total; }
    public void setTotal(Long total) { this.total = total; }

    public Integer getPage() { return page; }
    public void setPage(Integer page) { this.page = page; }

    public Integer getPageSize() { return pageSize; }
    public void setPageSize(Integer pageSize) { this.pageSize = pageSize; }

    public Integer getTotalPages() { return totalPages; }
    public void setTotalPages(Integer totalPages) { this.totalPages = totalPages; }
}
