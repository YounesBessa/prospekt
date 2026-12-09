# Prospekt API: Symfony 7.4 on PHP 8.4 + Apache.
FROM composer:2 AS composer

FROM php:8.4-apache

# OPcache is built into PHP 8.5+ (installing it there fails), so only install it on older versions.
RUN apt-get update -qq \
    && apt-get install -qy --no-install-recommends libicu-dev libzip-dev unzip \
    && docker-php-ext-install -j"$(nproc)" pdo_mysql intl zip \
    && if php -r 'exit(PHP_VERSION_ID < 80500 ? 0 : 1);'; then docker-php-ext-install opcache; fi \
    && rm -rf /var/lib/apt/lists/* \
    && mv "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini" \
    # variables_order=EGPCS exposes the container environment (APP_SECRET, DATABASE_URL...)
    # to PHP under Apache, so real environment variables win over the defaults of .env.
    && printf 'expose_php=0\nvariables_order=EGPCS\nopcache.validate_timestamps=0\nopcache.memory_consumption=128\n' > "$PHP_INI_DIR/conf.d/prospekt.ini" \
    && printf 'ServerName localhost\nServerTokens Prod\nServerSignature Off\n' > /etc/apache2/conf-enabled/zz-prospekt.conf

COPY --from=composer /usr/bin/composer /usr/bin/composer
COPY apache.conf /etc/apache2/sites-available/000-default.conf

ENV APP_ENV=prod \
    APP_DEBUG=0 \
    COMPOSER_ALLOW_SUPERUSER=1
WORKDIR /app

# Dependencies first, for better layer caching.
COPY composer.json composer.lock symfony.lock ./
RUN composer install --no-dev --prefer-dist --no-interaction --no-scripts --no-autoloader --no-progress

COPY . .
RUN composer dump-autoload --no-dev --classmap-authoritative \
    && composer dump-env prod \
    && php bin/console cache:warmup \
    && chown -R www-data:www-data var \
    && chmod +x docker-entrypoint.sh

EXPOSE 80
ENTRYPOINT ["/app/docker-entrypoint.sh"]
CMD ["apache2-foreground"]
