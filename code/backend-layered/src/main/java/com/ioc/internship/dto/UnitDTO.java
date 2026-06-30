package com.ioc.internship.dto;

public class UnitDTO {
    private Long id;
    private String name;
    private Boolean isUsed;

    public UnitDTO() {
    }

    public UnitDTO(Long id, String name) {
        this.id = id;
        this.name = name;
        this.isUsed = false;
    }

    public UnitDTO(Long id, String name, Boolean isUsed) {
        this.id = id;
        this.name = name;
        this.isUsed = isUsed;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public Boolean getIsUsed() {
        return isUsed;
    }

    public void setIsUsed(Boolean isUsed) {
        this.isUsed = isUsed;
    }
}
