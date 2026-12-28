package com.ioc.internship.dto;

import com.ioc.internship.common.constants.SystemConstants;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public class CheckoutRequest {

    @NotBlank(message = "{err.receiver.fullname.required}")
    private String fullName;

    @NotBlank(message = "{err.receiver.phone.required}")
    private String phone;

    @NotBlank(message = "{err.receiver.email.required}")
    @Email(message = "{err.receiver.email.invalid}")
    private String email;

    @NotBlank(message = "{err.receiver.address.required}")
    private String address;

    private String note;

    private String orderType = SystemConstants.ORDER_TYPE_COD;

    private java.util.List<Long> cartItemIds;

    public java.util.List<Long> getCartItemIds() {
        return cartItemIds;
    }

    public void setCartItemIds(java.util.List<Long> cartItemIds) {
        this.cartItemIds = cartItemIds;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public String getNote() {
        return note;
    }

    public void setNote(String note) {
        this.note = note;
    }

    public String getOrderType() {
        return orderType;
    }

    public void setOrderType(String orderType) {
        this.orderType = orderType;
    }
}
