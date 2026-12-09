<?php

namespace Okjt\Kit\Messaging\Sms;

use RuntimeException;

/** A text that wasn't sent, with the provider's reason. */
class SmsException extends RuntimeException {}
