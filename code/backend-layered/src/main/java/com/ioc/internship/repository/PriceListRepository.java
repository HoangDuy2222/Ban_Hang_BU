package com.ioc.internship.repository;

import com.ioc.internship.entity.PriceList;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface PriceListRepository extends JpaRepository<PriceList, Long> {
    void deleteByProduct_IdProduct(Long idProduct);
}
